import { Component, Input, type OnInit, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { MessageCreatorComponent } from 'app/shared/components/message-creator/message-creator.component';
import { MessageMode } from 'app/shared/models/swift-message.model';
import { MessageService } from 'app/shared/services/message.service';
import { MtMessageService } from 'app/shared/services/mt-message.service';
import { KeycloakProfile } from 'keycloak-js';
import { MessageConfirmationDialogComponent } from '../app-message-confirmation-dialog/app-message-confirmation-dialog';
import { MessageBodyFormComponent } from '../message-body-form/message-body-form.component';
import { MessageHeaderFormComponent } from '../message-header-form/message-header-form.component';
import { MessagePrintingDialogComponent } from '../message-printing-dialog/message-printing-dialog';
import { MessageSummaryComponent } from '../message-summary/message-summary.component';
import { MessageValidationComponent } from '../message-validation/message-validation.component';

@Component({
    selector: 'app-message-stepper',
    templateUrl: './message-stepper.component.html',
    styleUrls: ['./message-stepper.component.scss'],
    standalone: true,
    imports: [
        MessageSummaryComponent,
        MatStepperModule,
        MatButtonModule,
        MessageValidationComponent,
        MessageBodyFormComponent,
        MessageHeaderFormComponent,
        MatSelectModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatDialogModule,
        ReactiveFormsModule,
    ],
})
export class MessageStepperComponent implements OnInit {
    @Input() mode: MessageMode = 'prompted';
    @ViewChild(MessageSummaryComponent)
    summaryComponent!: MessageSummaryComponent;
    @ViewChild(MessageValidationComponent)
    validationComponent!: MessageValidationComponent;
    @ViewChild(MessageCreatorComponent)
    messageCreatorComponent!: MessageCreatorComponent;
    userProfile: KeycloakProfile | null = null;
    selectedQueueControl = new FormControl('MODIFICATION_QUEUE');
    constructor(
        private readonly messageService: MessageService,
        private readonly mtMessageService: MtMessageService,
        private readonly keycloakService: KeycloakService,
        private readonly dialog: MatDialog
    ) {}

    ngOnInit(): void {
        this.keycloakService.loadUserProfile().then((profile: KeycloakProfile) => {
            this.userProfile = profile;
        });

        // Subscribe to queue selection changes
        this.selectedQueueControl.valueChanges.subscribe((value) => {
            console.log('Queue selection changed:', value);
        });
    }

    hasValidationIssues(): boolean {
        if (!this.validationComponent) return true;
        return (
            this.validationComponent.validationResults.status === 'error' ||
            this.validationComponent.validationResults.issues.length > 0 ||
            this.validationComponent.formValidationErrors.length > 0 ||
            this.validationComponent.headerValidationIssues.length > 0 ||
            this.validationComponent.bodyValidationIssues.length > 0
        );
    }

    onStepChange(event: any): void {
        // When the summary step is selected, format the message
        if (event.selectedIndex === 3 && this.summaryComponent) {
            // 3 is the index of the summary step
            this.summaryComponent.formatMessageForDisplay();
        }
        if (event.selectedIndex === 2 && this.validationComponent) {
            this.validationComponent.validateMessage();
        }
    }
    handleDispose(): void {
        if (this.hasValidationIssues()) {
            console.log('bodyValidationIssues', this.validationComponent.bodyValidationIssues);
            console.log('headerValidationIssues', this.validationComponent.headerValidationIssues);
            console.log('networkValidationIssues', this.validationComponent.networkValidationIssues);
            console.log('formValidationIssues', this.validationComponent.formValidationErrors);
            const dialogRef = this.dialog.open(MessageConfirmationDialogComponent, {
                data: {
                    hasErrors: true,
                    validationIssues: this.validationComponent.validationResults.issues,
                    headerValidationIssues: this.validationComponent.headerValidationIssues,
                    bodyValidationIssues: this.validationComponent.bodyValidationIssues,
                    networkValidationIssues: this.validationComponent.networkValidationIssues,
                    formValidationIssues: this.validationComponent.formValidationErrors,
                },
                width: '600px',
                maxHeight: '80vh',
            });

            dialogRef.afterClosed().subscribe((result) => {
                if (result?.reset) {
                    this.messageService.resetForm();
                }
            });
            return;
        }

        this.messageService.getCurrentFormValues().subscribe((formValues) => {
            const messageData = {
                header: formValues.header,
                body: formValues.body,
                rawFormValues: this.messageService.getCurrentMessage().rawFormValues,
                status: 'PENDING',
                queue: this.selectedQueueControl.value,
            };

            this.mtMessageService.createMessage(messageData).subscribe({
                next: (response) => {
                    console.log(`Message disposed to ${this.selectedQueueControl.value}`, response);
                    this.messageService.disposeMessage();
                },
                error: (error) => {
                    console.error('Error disposing message:', error);
                },
            });
        });
    }
    handleFinish(): void {
        // Check for validation issues
        if (this.hasValidationIssues()) {
            const dialogRef = this.dialog.open(MessageConfirmationDialogComponent, {
                data: {
                    hasErrors: true,
                    validationIssues: this.validationComponent.validationResults.issues,
                    headerValidationIssues: this.validationComponent.headerValidationIssues,
                    bodyValidationIssues: this.validationComponent.bodyValidationIssues,
                    networkValidationIssues: this.validationComponent.networkValidationIssues,
                    formValidationIssues: this.validationComponent.formValidationErrors.map((error) => ({
                        field: error.fieldName,
                        message: Object.entries(error.errors)
                            .map(([key, value]) => `${key}: ${value}`)
                            .join(', '),
                    })),
                },
                width: '600px',
                maxHeight: '80vh',
            });

            dialogRef.afterClosed().subscribe((result) => {
                if (result?.reset) {
                    this.messageService.resetForm();
                }
            });
            return;
        }

        // If no validation issues, show confirmation dialog
        const dialogRef = this.dialog.open(MessageConfirmationDialogComponent, {
            data: {
                hasErrors: false,
                validationIssues: [],
                headerValidationIssues: [],
                bodyValidationIssues: [],
                networkValidationIssues: [],
                formValidationIssues: [],
            },
            width: '600px',
            maxHeight: '80vh',
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result?.confirmed) {
                this.messageService.getCurrentFormValues().subscribe((formValues) => {
                    const draftData = {
                        header: formValues.header,
                        body: formValues.body,
                        rawFormValues: this.messageService.getCurrentMessage().rawFormValues,
                        status: 'PENDING',
                        queue: this.selectedQueueControl.value,
                    };

                    this.mtMessageService.createMessage(draftData).subscribe(
                        (response) => {
                            console.log('Message Created successfully', response);
                            this.messageService.disposeMessage();
                        },
                        (error) => {
                            console.error('Error creating message', error);
                        }
                    );
                });
            } else if (result?.dispose) {
                this.messageService.getCurrentFormValues().subscribe((formValues) => {
                    const messageData = {
                        header: formValues.header,
                        body: formValues.body,
                        rawFormValues: this.messageService.getCurrentMessage().rawFormValues,
                        status: 'PENDING',
                        queue: this.selectedQueueControl.value,
                    };

                    this.mtMessageService.createMessage(messageData).subscribe({
                        next: (response) => {
                            console.log(`Message disposed to ${this.selectedQueueControl.value}`, response);
                            this.messageService.disposeMessage();
                        },
                        error: (error) => {
                            console.error('Error disposing message:', error);
                        },
                    });
                });
            } else if (result?.reset) {
                this.messageService.resetForm();
            }
        });
    }
    openPrintDialog(): void {
        console.log('openPrintDialog', this.messageService.getCurrentMessage());
        this.dialog.open(MessagePrintingDialogComponent, {
            width: '500px',
            data: this.messageService.getCurrentMessage(),
            panelClass: 'print-dialog',
        });
    }
}
