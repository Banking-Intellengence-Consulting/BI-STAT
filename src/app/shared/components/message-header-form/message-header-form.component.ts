import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { MessageMode } from 'app/shared/models/swift-message.model';
import { BicDetails, BicService } from 'app/shared/services/bic.service';
import { MessageService } from 'app/shared/services/message.service';
import { KeycloakProfile } from 'keycloak-js';
import { BehaviorSubject } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';
import { BicSearchModalComponent } from '../bic-search-modal/bic-search-modal.component';
import { MessageHeaderFormSkeletonComponent } from './message-header-form-skeleton.component';

@Component({
    selector: 'app-message-header-form',
    templateUrl: './message-header-form.component.html',
    styleUrls: ['./message-header-form.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        FormsModule,
        MatIconModule,
        MatTabsModule,
        MatButtonModule,
        MatCheckboxModule,
        MatAutocompleteModule,
        MessageHeaderFormSkeletonComponent,
    ],
})
export class MessageHeaderFormComponent implements OnInit {
    @Input() mode: MessageMode = 'prompted';
    headerForm: FormGroup;
    bics: BicDetails[] = [];
    bicsData: any[] = [];
    bicsList: any[] = [];
    selectedBic: any = null;
    selectedSenderBic: any = null;
    selectedReceiverBic: any = null;
    userProfile: KeycloakProfile | null = null;
    categories: { value: string; label: string }[] = [];
    messageTypes: { [category: string]: { value: string; label: string }[] } = {};
    filteredMessageTypes: { value: string; label: string }[] = [];
    categoriesLoaded$ = new BehaviorSubject<boolean>(false);
    isLoading = true;

    priorities = [
        { value: 'Normal', label: 'Normal' },
        { value: 'Urgent', label: 'Urgent' },
        { value: 'System', label: 'System' },
    ];

    constructor(
        private readonly fb: FormBuilder,
        private readonly messageService: MessageService,
        private readonly http: HttpClient,
        private readonly dialog: MatDialog,
        private readonly keycloakService: KeycloakService,
        private readonly bicService: BicService
    ) {
        this.headerForm = this.fb.group({
            category: ['', Validators.required],
            messageType: ['', Validators.required],
            Mreference: [''],
            sender: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{8}$|^[A-Z0-9]{11}$/)]],
            receiver: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{8}$|^[A-Z0-9]{11}$/)]],
            priority: ['Normal', Validators.required],
            uetr: [],
            finOption: ['standard'],
            deliveryOption: ['none'],
            userPde: [''],
            mur: [''],
            slaId: [''],
        });
    }

    ngOnInit(): void {
        this.isLoading = true;

        // Load user profile and set MUR
        this.keycloakService
            .loadUserProfile()
            .then((profile) => {
                if (profile) {
                    // Set the MUR to the username
                    this.headerForm.patchValue({
                        mur: profile.username || profile.email,
                        uetr: uuidv4(),
                    });
                }
            })
            .catch((error) => {
                console.error('Error loading user profile:', error);
            });

        // Rest of your existing ngOnInit code...
        Promise.all([this.loadUserProfile(), this.loadBics()]).then(() => {
            this.loadCategoriesAndTypes();
        });

        const currentMessage = this.messageService.getCurrentMessage();
        // Update headerForm with current message data
        console.log('Current message:', currentMessage);
        if (currentMessage?.headerForm) {
            // Find the matching BICs from the loaded BIC data
            if (currentMessage.headerForm.sender) {
                this.selectedSenderBic = this.bics.find((bic) => bic.bic === currentMessage.headerForm.sender);
            }
            if (currentMessage.headerForm.receiver) {
                this.selectedReceiverBic = this.bics.find((bic) => bic.bic === currentMessage.headerForm.receiver);
            }
            const messageType = currentMessage.headerForm.messageType;
            // Add listener for categories loading
            this.categoriesLoaded$
                .pipe(
                    filter((loaded) => loaded),
                    take(1)
                )
                .subscribe(() => {
                    // Find the category that contains the current message type
                    const matchingCategory = this.categories.find((category) => {
                        const types = this.messageTypes[category.value] || [];
                        return types.some((type) => type.value === messageType);
                    });

                    if (matchingCategory) {
                        // Set the category first
                        this.headerForm.patchValue({
                            category: matchingCategory.value,
                        });
                        this.onCategoryChange(matchingCategory.value);

                        // Then set the message type after the filtered types are loaded
                        setTimeout(() => {
                            this.headerForm.patchValue({
                                messageType: messageType,
                            });
                        });
                    }
                });

            // Set other form values
            this.headerForm.patchValue({
                ...currentMessage.headerForm,
                Mreference: currentMessage.headerForm.Mreference || '',
                sender: currentMessage.headerForm.sender || '',
                receiver: currentMessage.headerForm.receiver || '',
                priority: currentMessage.headerForm.priority || 'Normal',
                uetr: currentMessage.headerForm.uetr || '',
                finOption: currentMessage.headerForm.finOption || 'standard',
                deliveryOption: currentMessage.headerForm.deliveryOption || 'none',
                userPde: currentMessage.headerForm.userPde || '',
                mur: currentMessage.headerForm.mur || '',
                slaId: currentMessage.headerForm.slaId || '',
            });

            // If in readonly mode, disable all controls
            if (this.mode === 'readonly') {
                Object.keys(this.headerForm.controls).forEach((key) => {
                    this.headerForm.get(key)?.disable();
                });
            }
        }

        this.headerForm.valueChanges.subscribe((values) => {
            if (this.mode !== 'readonly') {
                this.messageService.updateHeader(values);
                this.messageService.updatePrintableMessage({
                    ...values,
                    sender: this.selectedSenderBic?.bic,
                    receiver: this.selectedReceiverBic?.bic,
                });
            }
        });

        this.headerForm.get('messageType')?.valueChanges.subscribe(() => {
            this.onMessageTypeChange();
        });

        this.headerForm.get('category')?.valueChanges.subscribe((category) => {
            this.onCategoryChange(category);
        });
    }

    async loadUserProfile(): Promise<void> {
        try {
            this.userProfile = await this.keycloakService.loadUserProfile();
        } catch (error) {
            console.error('Failed to load user profile:', error);
        }
    }

    loadCategoriesAndTypes(): void {
        // First check user permissions
        if (!this.userProfile?.id) {
            console.error('User ID not found');
            this.isLoading = false;
            return;
        }

        this.keycloakService.getPermissionsOfUser(this.userProfile.id).subscribe({
            next: (permissions) => {
                const allowedCategories = permissions
                    .filter((permission) => permission.startsWith('CREATION_MT_CATEGORY'))
                    .map((permission) => parseInt(permission.split(' ')[1], 10));

                if (allowedCategories.length > 0) {
                    // Load categories but filter based on permissions
                    this.http.get<any>('assets/json_format_test/message_categories.json').subscribe({
                        next: (data) => {
                            // Filter the message types based on allowed categories
                            const filteredData: any = {};

                            Object.entries(data).forEach(([key, value]) => {
                                const categoryNumber = parseInt(/\d+/.exec(key)?.[0] || '', 10);

                                if (allowedCategories.includes(categoryNumber)) {
                                    filteredData[key] = value;
                                }
                            });

                            this.messageTypes = filteredData;
                            this.categories = Object.keys(filteredData).map((key) => ({
                                value: key,
                                label: key,
                            }));

                            // Set initial category and message types if any categories are available
                            const firstCategory = this.categories[0]?.value;
                            if (firstCategory) {
                                this.headerForm.patchValue({
                                    category: firstCategory,
                                });
                                this.filteredMessageTypes = this.messageTypes[firstCategory] || [];
                            }

                            this.categoriesLoaded$.next(true);
                            this.isLoading = false;
                        },
                        error: (err) => {
                            console.error('Error loading message categories:', err);
                            this.isLoading = false;
                        },
                    });
                } else {
                    console.error('No message creation permissions found for the user.');
                    this.isLoading = false;
                }
            },
            error: (error) => {
                console.error('Error fetching user permissions:', error);
                this.isLoading = false;
            },
        });
    }

    onCategoryChange(categoryLabel: string): void {
        this.filteredMessageTypes = this.messageTypes[categoryLabel] || [];
        this.headerForm.get('messageType')?.reset();
        // Reset the body form when category changes
        this.messageService.resetBody();
    }

    onMessageTypeChange(): void {
        const selectedType = this.headerForm.get('messageType')?.value;
        console.log('Selected message type:', selectedType);
        const selectedCategory = this.headerForm.get('category')?.value;

        // Find the description from filteredMessageTypes
        const selectedMessageType = this.filteredMessageTypes.find((type) => type.value === selectedType);

        const description = selectedMessageType?.label || '';

        // Update the header with both type and description
        const headerValues = this.headerForm.value;
        headerValues.category = selectedCategory; // Ensure category is set
        headerValues.messageType = selectedType; // Ensure messageType is set

        try {
            this.messageService.updateHeader({
                ...headerValues,
                typeDescription: description, // Add the description
            });
            console.log('Updated header with message type and description', headerValues);
            this.messageService.resetBody();
        } catch (error) {
            console.error('Error updating header:', error);
        }
    }

    private loadBics(): void {
        this.bicService.getBicList().subscribe({
            next: (data) => {
                this.bics = data;
            },
            error: (err) => console.error('Error loading BICs:', err),
        });
    }

    generateUETR(): void {
        const newUETR = uuidv4();
        this.headerForm.patchValue({ uetr: newUETR });
    }
    openBicSearchModal(isSender: boolean): void {
        const dialogRef = this.dialog.open(BicSearchModalComponent, {
            width: '800px',
        });
        dialogRef.componentInstance.bicSelected.subscribe((bic) => {
            if (isSender) {
                this.selectedSenderBic = bic;
                this.headerForm.get('sender')?.setValue(bic.bic);
            } else {
                this.selectedReceiverBic = bic;
                this.headerForm.get('receiver')?.setValue(bic.bic);
            }
            dialogRef.close();
        });
    }

    onSenderSelect(event: any): void {
        // Handle both direct input and mat-option selection
        const value = event.target ? event.target.value : event.value;
        if (value && value.length >= 8) {
            // Only search when we have at least 8 characters (minimum BIC length)
            const matchedBic = this.bics.find((bic) => bic.bic.toUpperCase() === value.toUpperCase());
            if (matchedBic) {
                this.selectedSenderBic = matchedBic;
                this.headerForm.get('sender')?.setValue(matchedBic.bic);
            } else {
                this.selectedSenderBic = null;
            }
        } else {
            this.selectedSenderBic = null;
        }
    }

    onReceiverSelect(event: any): void {
        // Handle both direct input and mat-option selection
        const value = event.target ? event.target.value : event.value;
        if (value && value.length >= 8) {
            // Only search when we have at least 8 characters (minimum BIC length)
            const matchedBic = this.bics.find((bic) => bic.bic.toUpperCase() === value.toUpperCase());
            if (matchedBic) {
                this.selectedReceiverBic = matchedBic;
                this.headerForm.get('receiver')?.setValue(matchedBic.bic);
            } else {
                this.selectedReceiverBic = null;
            }
        } else {
            this.selectedReceiverBic = null;
        }
    }
}
