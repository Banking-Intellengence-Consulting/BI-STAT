import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
    selector: 'app-approve-message-form',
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
        MessageBodyFormComponent,
        MessageHeaderFormComponent,
        MessageValidationComponent,
        MessageSummaryComponent,
        MatStepperModule,
        MatTooltipModule,
        CdkScrollable,
        MatIconModule,
        RouterLink,
        MatButtonModule,
        MessageSidebarMenuComponent,
        MatSidenavModule,
    ],
    templateUrl: './approve-message-form.component.html',
    styleUrls: ['./approve-message-form.component.scss'],
})
export class ApproveMessageFormComponent implements OnInit, OnDestroy {
    private readonly subscription = new Subscription();
    approveForm: FormGroup;
    messageData: any;
    userProfile: KeycloakProfile | null = null;
    isCommentsPanelOpen = false;
    isDataLoaded = false;

    constructor(
        private readonly fb: FormBuilder,
        private readonly messageService: MessageService,
        private readonly mtMessageService: MtMessageService,
        private readonly keycloakService: KeycloakService,
        private readonly router: Router,
        private readonly route: ActivatedRoute,
        private readonly cdr: ChangeDetectorRef
    ) {
        this.approveForm = this.fb.group({
            comment: [''],
        });
    }

    ngOnInit(): void {
        // Load user profile first
        this.loadUserProfile().then(() => {
            // Get message ID from route parameter and fetch message
            this.subscription.add(
                this.route.params.subscribe((params) => {
                    const messageId = params['messageId'];
                    console.log('messageId', messageId);
                    if (messageId) {
                        this.fetchMessageData(messageId);
                    }
                })
            );
        });
    }

    private fetchMessageData(messageId: string): void {
        this.isDataLoaded = false;
        this.mtMessageService.getMessageById(messageId).subscribe({
            next: (message) => {
                // Check if the current user is the creator
                if (this.userProfile?.username === message.creator) {
                    console.error('Cannot approve own message');
                    this.router.navigate(['/message-processing/mt/approve']);
                    return;
                }

                this.messageData = message;
                // Create a complete message object with both header and body data
                console.log('message', message);
                this.messageService.updateMessage(message.messageContent);
                this.isDataLoaded = true;
                this.cdr.detectChanges();
            },
            error: (error) => {
                console.error('Error fetching message:', error);
                this.router.navigate(['/message-processing/mt/approve']);
            },
        });
    }

    onApprove(): void {
        if (this.messageData) {
            const approvalData = {
                messageId: this.messageData.id,
                status: 'APPROVED',
                comment:
                    this.approveForm.get('comment')?.value ??
                    'Approved without comments',
                performedBy: this.userProfile?.email ?? 'Unknown',
            };

            this.mtMessageService.updateMessageStatus(approvalData).subscribe({
                next: (response) => {
                    console.log('Message approved:', response);
                    localStorage.removeItem('messageBodyForm');
                    this.router.navigate(['/message-processing/mt/approvem']);
                },
                error: (error) => {
                    console.error('Error approving message:', error);
                },
            });
        }
    }

    onReject(): void {
        if (this.messageData) {
            const rejectionData = {
                messageId: this.messageData.id,
                status: 'REJECTED',
                comment:
                    this.approveForm.get('comment')?.value ??
                    'Rejected without comments',
                performedBy: this.userProfile?.email ?? 'Unknown',
            };
            this.mtMessageService.updateMessageStatus(rejectionData).subscribe({
                next: (response) => {
                    console.log('Message rejected:', response);
                    this.router.navigate(['/message-processing/mt/approve']);
                },
                error: (error) => {
                    console.error('Error rejecting message:', error);
                },
            });
        }
    }
    onChangeQueue(): void {
        if (this.messageData) {
            const changeQueueData = {
                id: this.messageData.id,
                status: 'PENDING',
                performedBy: this.userProfile?.email ?? 'Unknown',
                comment:
                    this.approveForm.get('comment')?.value ??
                    'Message moved to another queue',
                queue: 'MODIFICATION_QUEUE',
            };
            this.mtMessageService.changeQueue(changeQueueData).subscribe({
                next: (response) => {
                    console.log('Message moved to another queue:', response);
                    this.router.navigate(['/message-processing/mt/modify']);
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
    onCancel(): void {
        localStorage.removeItem('messageBodyForm');
        this.router.navigate(['/message-processing/mt/approve']);
    }

    toggleCommentsPanel(): void {
        this.isCommentsPanelOpen = !this.isCommentsPanelOpen;
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    private async loadUserProfile(): Promise<void> {
        try {
            this.userProfile = await this.keycloakService.loadUserProfile();
            if (!this.userProfile?.id) {
                console.error('User ID is undefined.');
                this.router.navigate(['/message-processing/mt/approve']);
            }
        } catch (error) {
            console.error('Failed to load user profile:', error);
            this.router.navigate(['/approve-message']);
        }
    }
}
