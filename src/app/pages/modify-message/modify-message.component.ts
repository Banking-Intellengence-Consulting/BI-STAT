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
import { MessageBodyFormComponent } from 'app/shared/components/message-body-form/message-body-form.component';
import { MessageDialogComponent } from 'app/shared/components/message-dialog/message-dialog.component';
import { MessagePrintingDialogComponent } from 'app/shared/components/message-printing-dialog/message-printing-dialog';
import { PrintableMessage } from 'app/shared/models/swift-message.model';
import { MessageService } from 'app/shared/services/message.service';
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
    oldContent?: string;
    queue: string;
    history: string[];
    printableMessage?: PrintableMessage;
}

export interface MtMessage {
    id: string;
    creator: string;
    creationTime: Date;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    message: string;
    name: string;
    queue?: string;
    oldContent?: string;
    history?: string[];
    printableMessage?: PrintableMessage;
    content?: string;
}

@Component({
    selector: 'app-modify-message',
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
        // MessagePrintingDialogComponent,
    ],
    templateUrl: './modify-message.component.html',
    styleUrl: './modify-message.component.css',
})
export class ModifyMessageComponent implements OnInit {
    displayedColumns: string[] = [
        'creator',
        'name',
        'creationTime',
        'status',
        'message',
        'actions',
    ];
    dataSource: MatTableDataSource<MtMessage>;
    searchControl = new FormControl('');
    statusFilter = new FormControl('');
    userProfile: KeycloakProfile | null = null;
    statuses = ['All', 'PENDING', 'APPROVED', 'REJECTED'];

    @ViewChild(MatPaginator) paginator: MatPaginator | undefined;
    @ViewChild(MatSort) sort: MatSort | undefined;
    @ViewChild('messageForm') messageForm: MessageBodyFormComponent | undefined;
    constructor(
        private readonly dialog: MatDialog,
        private readonly mtMessageService: MtMessageService,
        private readonly messageService: MessageService,
        private readonly router: Router,
        private readonly keycloakService: KeycloakService
    ) {
        this.dataSource = new MatTableDataSource<MtMessage>([]);
    }

    ngOnInit(): void {
        this.loadUserProfileAndFetchMessages();

        this.searchControl.valueChanges
            .pipe(debounceTime(400), distinctUntilChanged())
            .subscribe((value) => {
                this.dataSource.filterPredicate = (
                    data: MtMessage,
                    filter: string
                ) => {
                    const searchStr = filter.toLowerCase();
                    return (
                        data.name?.toLowerCase().includes(searchStr) ?? false
                    );
                };
                this.dataSource.filter = value
                    ? value.trim().toLowerCase()
                    : '';
            });

        this.statusFilter.valueChanges.subscribe(() => this.applyFilters());
    }
    openPrintDialog(message: any): void {
        const data = this.dialog.open(MessagePrintingDialogComponent, {
            width: '500px',
            data: message,
            panelClass: 'print-dialog',
        });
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
                const categories = permissions
                    .filter((permission) =>
                        permission.startsWith('MODIFICATION_MT_CATEGORY')
                    )
                    .map((permission) =>
                        parseInt(permission.split(' ')[1], 10)
                    );

                if (categories.length > 0) {
                    this.mtMessageService.getAllMessages().subscribe({
                        next: (messages) => {
                            const filteredMessages = (
                                messages as MessageResponse[]
                            ).filter((message) => {
                                const content = message.content || '';
                                const regex = new RegExp(
                                    `\\{2:I(${categories.join('|')})`
                                );
                                return regex.test(content);
                            });

                            this.dataSource.data = filteredMessages
                                .map((message) => ({
                                    id: message._id?.$oid ?? message.id ?? '',
                                    creator: message.creator,
                                    name:
                                        message.printableMessage?.header?.type +
                                        ' ' +
                                        message.printableMessage?.header?.uetr,
                                    uetr: message.printableMessage?.header
                                        ?.uetr,
                                    creationTime: new Date(
                                        message.creationTime
                                    ),
                                    status: message.status,
                                    message: message.content,
                                    queue: message.queue,
                                    history: message.history,
                                    oldContent: message.oldContent,
                                    printableMessage: message.printableMessage,
                                    content: message.content,
                                }))
                                .sort(
                                    (a, b) =>
                                        b.creationTime.getTime() -
                                        a.creationTime.getTime()
                                )
                                .filter(
                                    (message) =>
                                        message.queue === 'MODIFICATION_QUEUE'
                                );
                        },
                        error: (error) => {
                            console.error('Error fetching messages:', error);
                        },
                    });
                } else {
                    console.error(
                        'No approval permissions found for the user.'
                    );
                }
            },
            error: (error) => {
                console.error('Error fetching user permissions:', error);
            },
        });
    }
    refreshData(): void {
        this.loadUserProfileAndFetchMessages();
    }
    applyFilters() {
        const statusFilter = this.statusFilter.value;

        this.dataSource.filterPredicate = (data: MtMessage, filter: string) => {
            const matchesStatus =
                statusFilter === 'All' || data.status === statusFilter;
            return matchesStatus;
        };

        this.dataSource.filter = 'trigger';
    }

    openMessageDialog(message: any): void {
        console.log('Opening message dialog with message:', message);
        this.dialog.open(MessageDialogComponent, {
            width: '600px',
            data: { ...message, context: 'modify' },
            panelClass: 'message-dialog-container',
        });
    }

    showNotification(message: string): void {
        const notification = document.createElement('div');
        notification.className = 'notification';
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

    getStatusClass(status: string): string {
        switch (status) {
            case 'APPROVED':
                return 'status-approved';
            case 'REJECTED':
                return 'status-rejected';
            case 'PENDING':
                return 'status-pending';
            default:
                return '';
        }
    }

    navigateToModify(messageId: string): void {
        this.router.navigate([
            '/message-processing/mt/modify-message-form',
            messageId,
        ]);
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

    quickSendToApprove(message: MtMessage): void {
        const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
            data: {
                title: 'Send to Approval',
                message: `Are you sure you want to send this message to approval queue?`,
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
                message.queue = 'APPROVAL_QUEUE';
                this.mtMessageService.changeQueue(message).subscribe({
                    next: () => {
                        this.showNotification(
                            `Message has been sent to approval queue`
                        );
                        this.refreshData();
                    },
                    error: (error) => {
                        console.error(
                            'Error sending message to approval:',
                            error
                        );
                        this.showNotification(
                            'Error sending message to approval'
                        );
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
                this.mtMessageService
                    .updateMessageStatus({ ...message, status: 'DELETED' })
                    .subscribe({
                        next: () => {
                            this.showNotification(`Message has been deleted`);
                            this.refreshData();
                        },
                        error: (error) => {
                            console.error('Error deleting message:', error);
                            this.showNotification('Error deleting message');
                        },
                    });
            }
        });
    }
}
