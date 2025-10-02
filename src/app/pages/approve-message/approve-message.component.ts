import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { ConfirmationDialogComponent } from 'app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { MessageDialogComponent } from 'app/shared/components/message-dialog/message-dialog.component';
import { MessagePrintingDialogComponent } from 'app/shared/components/message-printing-dialog/message-printing-dialog';
import { PrintableMessage } from 'app/shared/models/swift-message.model';
import { MtMessageService } from 'app/shared/services/mt-message.service';
import { KeycloakProfile } from 'keycloak-js';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

interface MessageResponse {
    _id: { $oid: string };
    id?: string;
    creator: string;
    name: string;
    creationTime: string | Date;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    content: string;
    queue: string;
    history: string[];
    printableMessage?: PrintableMessage;
}

export interface MtMessage {
    id: string;
    content: string;
    name: string;
    creator: string;
    creationTime: Date;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    queue: string;
    history: string[];
    printableMessage?: PrintableMessage;
}

@Component({
    selector: 'app-approve-message',
    standalone: true,
    imports: [
        CommonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatOptionModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        ReactiveFormsModule,
        MatTooltipModule,
        MatDialogModule,
        CdkScrollable,
        MatIconModule,
        RouterLink,
        MatButtonModule,
    ],
    templateUrl: './approve-message.component.html',
    styleUrls: ['./approve-message.component.css'],
})
export class ApproveMessageComponent implements OnInit {
    displayedColumns: string[] = ['creator', 'name', 'creationTime', 'status', 'message', 'actions'];
    dataSource: MatTableDataSource<MtMessage>;
    searchControl = new FormControl('');
    statusFilter = new FormControl('');
    userProfile: KeycloakProfile | null = null;
    statuses = ['All', 'PENDING', 'APPROVED', 'REJECTED'];
    categories: number[] = [];

    @ViewChild(MatPaginator) paginator: MatPaginator | undefined;
    @ViewChild(MatSort) sort: MatSort | undefined;

    constructor(
        private readonly dialog: MatDialog,
        private readonly mtMessageService: MtMessageService,
        private readonly keycloakService: KeycloakService,
        private readonly router: Router
    ) {
        this.dataSource = new MatTableDataSource<MtMessage>([]);
    }

    ngOnInit(): void {
        this.loadUserProfileAndFetchMessages();

        this.searchControl.valueChanges.pipe(debounceTime(400), distinctUntilChanged()).subscribe((value) => {
            this.dataSource.filterPredicate = (data: MtMessage, filter: string) => {
                const searchStr = filter.toLowerCase();
                return data.name?.toLowerCase().includes(searchStr) ?? false;
            };
            this.dataSource.filter = value ? value.trim().toLowerCase() : '';
        });

        this.statusFilter.valueChanges.subscribe(() => this.applyFilters());
    }

    ngAfterViewInit() {
        this.dataSource.paginator = this.paginator ?? null;
        this.dataSource.sort = this.sort ?? null;

        this.dataSource.sortingDataAccessor = (item, property) => {
            if (property === 'creationTime') {
                return new Date(item.creationTime).getTime();
            }
            return item[property as keyof MtMessage] as string | number;
        };
    }

    fetchMessages(): void {
        const userId = this.userProfile?.id;
        if (!userId) {
            console.error('User ID is undefined.');
            return;
        }

        this.keycloakService.getPermissionsOfUser(userId).subscribe({
            next: (permissions) => {
                this.categories = permissions
                    .filter((permission) => permission.startsWith('APPROVAL_MT_CATEGORY'))
                    .map((permission) => parseInt(permission.split(' ')[1], 10));

                if (this.categories.length > 0) {
                    this.mtMessageService.getAllMessages().subscribe({
                        next: (messages) => {
                            const filteredMessages = messages
                                .filter((message) => {
                                    const content = message.content || '';
                                    const regex = new RegExp(`\\{2:I(${this.categories.join('|')})`);
                                    return regex.test(content);
                                })
                                .filter((message) => message.queue === 'APPROVAL_QUEUE');

                            this.dataSource.data = filteredMessages.map((message) => ({
                                id: message._id?.$oid ?? message.id ?? '',
                                creator: message.creator,
                                name:
                                    message.messageContent.headerForm.messageType +
                                    ' ' +
                                    message.messageContent.headerForm.uetr,
                                uetr: message.messageContent.headerForm.uetr,
                                creationTime: new Date(message.creationTime),
                                status: message.status,
                                message: message.content,
                                queue: message.queue,
                                history: message.history,
                                oldContent: message.oldContent,
                                printableMessage: message.printableMessage,
                                content: message.content,
                            }));
                        },
                        error: (error) => {
                            console.error('Error fetching messages:', error);
                        },
                    });
                } else {
                    console.error('No approval permissions found for the user.');
                }
            },
            error: (error) => {
                console.error('Error fetching user permissions:', error);
            },
        });
    }

    applyFilters() {
        const statusFilter = this.statusFilter.value;

        this.dataSource.filterPredicate = (data: MtMessage, filter: string) => {
            const matchesStatus = statusFilter === 'All' || data.status === statusFilter;
            return matchesStatus;
        };

        this.dataSource.filter = 'trigger';
    }

    openMessageDialog(message: any): void {
        this.dialog.open(MessageDialogComponent, {
            width: '600px',
            data: { ...message, context: 'approve' },
            panelClass: 'message-dialog-container',
        });
    }

    approveMessage(message: MtMessage): void {
        message.status = 'APPROVED';
        this.showNotification(`Message from ${message.creator} has been approved`);
    }

    rejectMessage(message: MtMessage): void {
        message.status = 'REJECTED';
        this.showNotification(`Message from ${message.creator} has been rejected`);
    }

    resetStatus(message: MtMessage): void {
        message.status = 'PENDING';
        this.showNotification(`Message from ${message.creator} has been reset to pending`);
    }

    showNotification(message: string, type: 'success' | 'error' = 'success'): void {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }, 100);
    }

    goToReview(messageId: string): void {
        this.router.navigate(['/message-processing/mt/approve-message-form', messageId]);
    }

    canApproveMessage(creator: string): boolean {
        return this.userProfile?.email !== creator;
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800';
            case 'APPROVED':
                return 'bg-green-100 text-green-800';
            case 'REJECTED':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }
    openPrintDialog(message: any): void {
        console.log('Opening print dialog with message:', message);
        const data = this.dialog.open(MessagePrintingDialogComponent, {
            width: '500px',
            data: message,
            panelClass: 'print-dialog',
        });
    }
    private async loadUserProfileAndFetchMessages(): Promise<void> {
        try {
            this.userProfile = await this.keycloakService.loadUserProfile();
            if (this.userProfile?.id) {
                this.fetchMessages();
            } else {
                console.error('User ID is undefined.');
            }
        } catch (error) {
            console.error('Failed to load user profile:', error);
        }
    }

    refreshData(): void {
        // Reload the data from the service
        this.mtMessageService.getAllMessages().subscribe({
            next: (messages) => {
                // Map the service response to the component's MtMessage interface
                this.dataSource.data = messages.map(
                    (msg) =>
                        ({
                            ...msg,
                            message: msg.content || '',
                            creationTime: new Date(msg.creationTime).toISOString(),
                        }) as MtMessage
                );
            },
            error: (error) => {
                console.error('Error refreshing messages:', error);
            },
        });
    }

    quickApprove(message: MtMessage): void {
        const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
            data: {
                title: 'Quick Approve',
                message: `Are you sure you want to approve message from ${message.creator}?`,
                confirmText: 'Approve',
                cancelText: 'Cancel',
                icon: {
                    name: 'heroicons_outline:exclamation-triangle',
                    color: 'primary',
                },
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                message.status = 'APPROVED';
                this.mtMessageService.updateMessageStatus(message).subscribe({
                    next: () => {
                        this.showNotification(`Message from ${message.creator} has been approved`);
                        this.refreshData();
                    },
                    error: (error) => {
                        console.error('Error approving message:', error);
                        this.showNotification('Error approving message', 'error');
                    },
                });
            }
        });
    }

    quickReject(message: MtMessage): void {
        const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
            data: {
                title: 'Quick Reject',
                message: `Are you sure you want to reject message from ${message.creator}?`,
                confirmText: 'Reject',
                cancelText: 'Cancel',
                icon: {
                    name: 'heroicons_outline:exclamation-triangle',
                    color: 'warn',
                },
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                message.status = 'REJECTED';
                this.mtMessageService.updateMessageStatus(message).subscribe({
                    next: () => {
                        this.showNotification(`Message from ${message.creator} has been rejected`);
                        this.refreshData();
                    },
                    error: (error) => {
                        console.error('Error rejecting message:', error);
                        this.showNotification('Error rejecting message', 'error');
                    },
                });
            }
        });
    }

    sendToModification(message: MtMessage): void {
        const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
            data: {
                title: 'Send to Modification',
                message: `Are you sure you want to send this message to modification queue?`,
                confirmText: 'Send',
                cancelText: 'Cancel',
                icon: {
                    name: 'heroicons_outline:exclamation-triangle',
                    color: 'primary',
                },
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                message.queue = 'MODIFICATION_QUEUE';
                this.mtMessageService.changeQueue(message).subscribe({
                    next: () => {
                        this.showNotification(`Message has been sent to modification queue`);
                        this.refreshData();
                    },
                    error: (error) => {
                        console.error('Error sending message to modification:', error);
                        this.showNotification('Error sending message to modification', 'error');
                    },
                });
            }
        });
    }

    deleteMessage(message: MtMessage): void {
        const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
            data: {
                title: 'Delete Message',
                message: `Are you sure you want to delete this message? This action cannot be undone.`,
                confirmText: 'Delete',
                cancelText: 'Cancel',
                icon: {
                    name: 'heroicons_outline:exclamation-triangle',
                    color: 'warn',
                },
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.mtMessageService.updateMessageStatus({ ...message, status: 'DELETED' }).subscribe({
                    next: () => {
                        this.showNotification(`Message has been deleted`);
                        this.refreshData();
                    },
                    error: (error) => {
                        console.error('Error deleting message:', error);
                        this.showNotification('Error deleting message', 'error');
                    },
                });
            }
        });
    }
}
