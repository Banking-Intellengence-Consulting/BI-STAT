import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { LogService } from 'app/shared/services/log.service';
import { NotificationService } from 'app/shared/services/notification.service';
import { PermissionService } from 'app/shared/services/permission.service';
import { KeycloakProfile } from 'keycloak-js';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-permission-approval',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    imports: [
        CommonModule,
        MatTableModule,
        MatPaginatorModule,
        MatIconModule,
        MatButtonModule,
        MatSortModule,
        RouterLink,
        CdkScrollable,
    ],
    templateUrl: './permission-approval.component.html',
    styleUrls: ['./permission-approval.component.css'],
    providers: [DatePipe],
})
export class PermissionApprovalComponent implements OnInit {
    pendingRequests: any[] = [];
    loggedInUserEmail: string | null | undefined = null;
    displayedColumns: string[] = [
        'permission',
        'userEmail',
        'createdBy',
        'createdAt',
        'actions',
    ];
    userSession: any;

    ngOnInit(): void {
        this.loadRequests();
        this.loadLoggedInUser();
        this.loadUserProfile();
    }

    userProfile: KeycloakProfile | null = null;
    dataSource = new MatTableDataSource<any>([]);
    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    constructor(
        private readonly keyclockService: KeycloakService,
        private readonly datePipe: DatePipe,
        private readonly notificationService: NotificationService,
        private readonly logService: LogService,
        private permissionService: PermissionService
    ) {}

    async loadLoggedInUser(): Promise<void> {
        try {
            const profile = await this.keyclockService.loadUserProfile();
            console.log('Logged-in user profile:', profile);
            this.loggedInUserEmail = profile.email;
        } catch (error) {
            console.error('Failed to load logged-in user profile:', error);
        }
    }

    loadRequests(): void {
        this.permissionService.getPendingRequests().subscribe((requests) => {
            this.pendingRequests = requests;
            this.dataSource.data = this.pendingRequests;
            this.dataSource.paginator = this.paginator;
            this.dataSource.sort = this.sort;
            this.dataSource.sortingDataAccessor = (item, property) => {
                switch (property) {
                    case 'createdAt':
                        return new Date(item[property]).getTime();
                    default:
                        return item[property];
                }
            };
        });
    }

    isCreator(request: any): boolean {
        return request.createdBy === this.loggedInUserEmail;
    }

    approveRequest(id: number): void {
        this.permissionService.approveRequest(id).subscribe(() => {
            this.loadRequests();
        });
    }

    approveUser(request: any): void {
        if (request.action === 'ADDING APPROVAL') {
            this.permissionService.approveRequest(request.id).subscribe(() => {
                console.log('Permission approved!');
                const userId = request.userId;
                let permissions = request.permission;

                permissions = [permissions];

                if (Array.isArray(permissions) && permissions.length > 0) {
                    this.keyclockService
                        .addPermissionToUser(userId, permissions)
                        .subscribe(
                            (response) => {
                                console.log(
                                    'Permissions added to user:',
                                    response
                                );
                                this.loadRequests();
                                Swal.fire({
                                    icon: 'success',
                                    title: 'Permission Approved',
                                    text: `The permission "${request.permission}" has been approved for ${request.userEmail}.`,
                                    timer: 2000,
                                    showConfirmButton: false,
                                });
                                this.logService.logAction(
                                    this.userProfile?.id!,
                                    `${this.userProfile?.email}`,
                                    this.userSession?.id!,
                                    this.userSession?.ipAddress!,
                                    this.userSession?.start!,
                                    this.userSession?.lastAccess!,
                                    this.calculateTimeActive(
                                        this.userSession?.start
                                    ),
                                    'Permission approved',
                                    `User ${this.userProfile?.email} approved permission ${request.permission} for user ${request.userEmail}`,
                                    'permission'
                                );
                            },
                            (error) => {
                                console.error(
                                    'Error adding permissions to user:',
                                    error
                                );
                                Swal.fire({
                                    icon: 'error',
                                    title: 'Error',
                                    text: 'Failed to add permissions to the user. Please try again.',
                                });
                            }
                        );
                } else {
                    console.error('No permissions to add for user:', userId);
                }
            });
        } else if (request.action === 'DELETING APPROVAL') {
            this.approveDeletion(request); // Handle approve deletion action
        }
    }

    approveDeletion(request: any): void {
        Swal.fire({
            title: 'Are you sure?',
            text: `Do you want to approve the deletion of permission "${request.permission}" from ${request.userEmail}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, approve deletion!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                this.keyclockService
                    .removePermissionFromUser(
                        request.userId,
                        request.permission
                    )
                    .subscribe(
                        (response) => {
                            console.log('Permission removed:', response);
                            this.approveRequest(request.id);
                            this.loadRequests();
                            Swal.fire({
                                icon: 'success',
                                title: 'Deletion Approved',
                                text: `The permission "${request.permission}" has been removed from ${request.userEmail}.`,
                                timer: 2000,
                                showConfirmButton: false,
                            });
                            this.logService.logAction(
                                this.userProfile?.id!,
                                `${this.userProfile?.email}`,
                                this.userSession?.id!,
                                this.userSession?.ipAddress!,
                                this.userSession?.start!,
                                this.userSession?.lastAccess!,
                                this.calculateTimeActive(
                                    this.userSession?.start
                                ),
                                'Permission Deleted',
                                `User ${this.userProfile?.email} approved the deletion of the permission ${request.permission} for user ${request.userEmail}`,
                                'permission'
                            );
                        },
                        (error) => {
                            console.error('Error removing permission:', error);
                            Swal.fire({
                                icon: 'error',
                                title: 'Error',
                                text: 'Failed to remove permission. Please try again.',
                            });
                        }
                    );
            }
        });
    }
    disapproveRequest(request: any): void {
        Swal.fire({
            title: 'Are you sure?',
            text: 'Do you want to disapprove this request?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, disapprove!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                this.permissionService.deleteRequest(request.id).subscribe(
                    () => {
                        this.loadRequests();
                        Swal.fire({
                            icon: 'success',
                            title: 'Request Disapproved',
                            text: 'The request has been deleted.',
                            timer: 2000,
                            showConfirmButton: false,
                        });
                        this.logService.logAction(
                            this.userProfile?.id!,
                            `${this.userProfile?.email}`,
                            this.userSession?.id!,
                            this.userSession?.ipAddress!,
                            this.userSession?.start!,
                            this.userSession?.lastAccess!,
                            this.calculateTimeActive(this.userSession?.start),
                            'Permission disapproved',
                            `User ${this.userProfile?.email} disapproved the permission ${request.permission} for user ${request.userEmail}`,
                            'permission'
                        );
                    },
                    (error) => {
                        console.error('Error deleting request:', error);
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Failed to disapprove the request. Please try again.',
                        });
                    }
                );
            }
        });
    }

    async loadUserProfile(): Promise<void> {
        try {
            this.userProfile = await this.keyclockService.loadUserProfile();
        } catch (error) {
            console.error('Failed to load user profile:', error);
            this.notificationService.showError(
                'Failed to load user profile. Please try again later.'
            );
        }
    }

    formatTimeStamp(timestamp: string): string {
        return this.datePipe.transform(timestamp, 'dd/MM/yyyy, HH:mm') || '';
    }

    calculateTimeActive(start: number): string {
        if (!start) return 'N/A';

        const now = Date.now();
        const duration = now - start;
        const seconds = Math.floor((duration / 1000) % 60);
        const minutes = Math.floor((duration / (1000 * 60)) % 60);
        const hours = Math.floor((duration / (1000 * 60 * 60)) % 24);

        return `${hours}h ${minutes}m ${seconds}s`;
    }
}
