import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { MessageBodyFormComponent } from 'app/shared/components/message-body-form/message-body-form.component';
import { MessageHeaderFormComponent } from 'app/shared/components/message-header-form/message-header-form.component';
import { MessageSidebarMenuComponent } from 'app/shared/components/message-sidebar-menu/message-sidebar-menu.component';
import { MessageSummaryComponent } from 'app/shared/components/message-summary/message-summary.component';
import { MessageValidationComponent } from 'app/shared/components/message-validation/message-validation.component';
import { MessageService } from 'app/shared/services/message.service';
import { MtMessageService } from 'app/shared/services/mt-message.service';
import { KeycloakProfile } from 'keycloak-js';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-modify-message-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatCardModule,
        MatIconModule,
        MatSelectModule,
        MatExpansionModule,
        MatDatepickerModule,
        MatButtonModule,
        MatProgressBarModule,
        MatStepperModule,
        MessageBodyFormComponent,
        MessageHeaderFormComponent,
        MessageValidationComponent,
        MessageSummaryComponent,
        MatTooltipModule,
        CdkScrollable,
        MatIconModule,
        RouterLink,
        MatButtonModule,
        MessageSidebarMenuComponent,
        MatIconModule,
        RouterLink,
        MatButtonModule,
        CdkScrollable,
        MatSidenavModule,
    ],
    templateUrl: './modify-message-form.component.html',
    styleUrls: ['./modify-message-form.component.scss'],
})
export class ModifyMessageFormComponent implements OnInit, OnDestroy {
    private readonly subscription = new Subscription();
    messageData: any;
    isDataLoaded = false;
    userProfile: KeycloakProfile | null = null; // Replace with actual type if available
    constructor(
        private readonly messageService: MessageService,
        private readonly mtMessageService: MtMessageService,
        private readonly router: Router,
        private readonly route: ActivatedRoute,
        private readonly cdr: ChangeDetectorRef,
        private readonly keycloakService: KeycloakService
    ) {}

    ngOnInit(): void {
        // Load user profile first
        this.loadUserProfile().then(() => {
            // Get message ID from route parameter and fetch message
            this.subscription.add(
                this.route.params.subscribe((params) => {
                    const messageId = params['messageId'];
                    if (messageId) {
                        this.fetchMessageData(messageId);
                    }
                    console.log('messageId', messageId);
                })
            );
        });
    }

    onChangeQueue(): void {
        if (this.messageData) {
            const changeQueueData = {
                id: this.messageData.id,
                status: 'PENDING',
                performedBy: this.userProfile?.email ?? 'Unknown',
                queue: 'APPROVAL_QUEUE',
            };
            console.log('changeQueueData', changeQueueData);
            this.mtMessageService.changeQueue(changeQueueData).subscribe({
                next: (response) => {
                    console.log('Message moved to another queue:', response);
                    this.router.navigate(['/message-processing/mt/approve']);
                },
                error: (error) => {
                    console.error(
                        'Error moving message to another queue:',
                        error
                    );
                },
            });
        }
    }
    private fetchMessageData(messageId: string): void {
        this.isDataLoaded = false;
        this.mtMessageService.getMessageById(messageId).subscribe({
            next: (message) => {
                this.messageData = message;
                console.log('message', message);
                this.messageService.updateMessage({
                    ...message.messageContent,
                    printableMessage: message.printableMessage,
                });

                this.isDataLoaded = true;
                this.cdr.detectChanges();
            },
            error: (error) => {
                console.error('Error fetching message:', error);
                this.router.navigate(['/message-processing/mt/modify']);
            },
        });
    }

    private async loadUserProfile(): Promise<void> {
        try {
            this.userProfile = await this.keycloakService.loadUserProfile();
            if (!this.userProfile?.id) {
                console.error('User ID is undefined.');
                this.router.navigate(['/message-processing/mt/modify']);
            }
        } catch (error) {
            console.error('Failed to load user profile:', error);
            this.router.navigate(['/message-processing/mt/modify']);
        }
    }

    onSave(): void {
        if (this.messageData) {
            const currentMessage =
                this.messageService.currentMessage$.subscribe((message) => {
                    this.messageData.messageContent = message;
                });
            const updateData = {
                messageId: this.messageData.id,
                messageContent: this.messageData.messageContent,
            };

            this.mtMessageService.updateMessageContent(updateData).subscribe({
                next: (response) => {
                    console.log('Message updated:', response);
                    this.router.navigate(['/message-processing/mt/modify']);
                },
                error: (error) => {
                    console.error('Error updating message:', error);
                },
            });
        }
    }

    onCancel(): void {
        localStorage.removeItem('messageBodyForm');
        this.router.navigate(['/message-processing/mt/modify']);
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }
}
