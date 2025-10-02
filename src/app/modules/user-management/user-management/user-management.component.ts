import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { FilterDialogComponent } from 'app/shared/components/filter-dialog/filter-dialog.component';
import { ManagePermissionsDialogComponent } from 'app/shared/components/manage-permissions-dialog/manage-permissions-dialog.component';
import { UserDetailsDialogComponent } from 'app/shared/components/user-details-dialog/user-details-dialog.component';
import { LogService } from 'app/shared/services/log.service';
import { NotificationService } from 'app/shared/services/notification.service';
import { UserManagementService } from 'app/shared/services/user-management.service';
import { KeycloakProfile } from 'keycloak-js';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-user-management',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatTableModule,
        MatPaginatorModule,
        MatIconModule,
        RouterLink,
        MatButtonModule,
        CdkScrollable,
        MatSortModule,
    ],
    encapsulation: ViewEncapsulation.None,
    templateUrl: './user-management.component.html',
    styleUrls: ['./user-management.component.css'],
    providers: [DatePipe],
})
export class UserManagementComponent implements OnInit {
    users: any[] = [];
    userProfile: KeycloakProfile | null = null;
    displayedColumns: string[] = [
        'username',
        'email',
        'firstName',
        'lastName',
        'createdTimestamp',
        'status',
        'permissions',
        'actions',
    ];

    clientId: string = 'eb4a4097-1e9f-4a27-95a9-1c26eb7fea96'; // Directly set the clientId
    accessToken: string = '';
    dataSource = new MatTableDataSource<any>([]);
    userSession: any;
    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    constructor(
        private readonly userManagementService: UserManagementService,
        private readonly datePipe: DatePipe,
        private readonly keycloakService: KeycloakService,
        private readonly notificationService: NotificationService,
        private readonly logService: LogService,
        private readonly router: Router,
        public dialog: MatDialog
    ) {}

    ngOnInit(): void {
        this.loadUsers();
        this.loadUserProfile();
        this.keycloakService.getActiveSessionsByUserLoggedIn().subscribe(
            (data) => {
                this.userSession = data[data.length - 1];
            },
            (error) => console.error('Error fetching active sessions:', error)
        );
    }

    openFilterDialog(): void {
        const dialogRef = this.dialog.open(FilterDialogComponent);

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.applyFilter(result);
            }
        });
    }

    applyFilter(filter: { connectionStatus: string; accountStatus: string }): void {
        this.dataSource.filterPredicate = (data: any, filter: string): boolean => {
            const parsedFilter = JSON.parse(filter);
            const matchesConnectionStatus = parsedFilter.connectionStatus
                ? parsedFilter.connectionStatus === 'online'
                    ? data.isActive
                    : !data.isActive
                : true;
            const matchesAccountStatus = parsedFilter.accountStatus
                ? parsedFilter.accountStatus === 'enabled'
                    ? data.enabled
                    : !data.enabled
                : true;
            return matchesConnectionStatus && matchesAccountStatus;
        };

        this.dataSource.filter = JSON.stringify(filter);
    }

    async loadUsers(): Promise<void> {
        try {
            this.dataSource.data = await this.userManagementService.getUsers();
            this.sortAndPaginateUsers();
            await this.fetchActiveSessions();
        } catch (error) {
            console.error('Error loading users:', error);
            this.notificationService.showError('Failed to load users. Please try again later.');
        }
    }

    async enableUser(user: any): Promise<void> {
        try {
            await this.userManagementService.enableUser(user);
            await this.loadUsers();
            this.notificationService.showSuccess('User enabled successfully.');
        } catch (error) {
            console.error('Failed to enable user:', error);
            this.notificationService.showError('Failed to enable user. Please try again later.');
        }
    }

    openAddUserForm(): void {
        Swal.fire({
            title: 'Add User',
            html:
                '<input id="swal-username" class="swal2-input" placeholder="Username">' +
                '<input id="swal-email" class="swal2-input" placeholder="Email">' +
                '<input id="swal-firstName" class="swal2-input" placeholder="First Name">' +
                '<input id="swal-lastName" class="swal2-input" placeholder="Last Name">',
            confirmButtonText: 'Submit',
            showCancelButton: true,
            preConfirm: () => {
                const username = (document.getElementById('swal-username') as HTMLInputElement).value;
                const email = (document.getElementById('swal-email') as HTMLInputElement).value;
                const firstName = (document.getElementById('swal-firstName') as HTMLInputElement).value;
                const lastName = (document.getElementById('swal-lastName') as HTMLInputElement).value;

                if (!username || !email || !firstName || !lastName) {
                    Swal.showValidationMessage('All fields are required!');
                }
                return { username, email, firstName, lastName };
            },
        }).then((result) => {
            if (result.isConfirmed) {
                const userData = {
                    username: result.value?.username,
                    email: result.value?.email,
                    firstName: result.value?.firstName,
                    lastName: result.value?.lastName,
                    enabled: false,
                    credentials: [
                        {
                            type: 'password',
                            value: 'New@2025*',
                            temporary: true,
                        },
                    ],
                };

                this.userManagementService
                    .addUser(userData)
                    .then(() => {
                        Swal.fire('Success', 'User added successfully!', 'success');
                        this.logService.logAction(
                            this.userProfile?.id!,
                            `${this.userProfile?.email}`,
                            this.userSession?.id!,
                            this.userSession?.ipAddress!,
                            this.userSession?.start!,
                            this.userSession?.lastAccess!,
                            this.calculateTimeActive(this.userSession?.start),
                            'A new user has been added',
                            `User ${userData.firstName} ${userData.lastName} added`,
                            'user'
                        );
                        this.notificationService
                            .createNotification({
                                tableName: 'users',
                                message: 'A new user is waiting for approval',
                                creationTime: new Date().toISOString(),
                                expirationTime: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
                                link: '/user-management/approve-users', // 2 days later
                            })
                            .subscribe(
                                (response) => console.log('Notification created successfully:', response),
                                (error) => console.error('Error creating notification:', error)
                            );
                        this.loadUsers();
                    })
                    .catch((error) => {
                        Swal.fire('Error', `Failed to add user: ${error.error?.error_description}`, 'error');
                        if (error.status === 0) {
                            this.logService.logAction(
                                this.userProfile?.id!,
                                `${this.userProfile?.email}`,
                                this.userSession?.id!,
                                this.userSession?.ipAddress!,
                                this.userSession?.start!,
                                this.userSession?.lastAccess!,
                                this.calculateTimeActive(this.userSession?.start),
                                'Network error',
                                `Failed to add user due to network error: ${error.message}`,
                                'network'
                            );
                        }
                    });
            }
        });
    }

    confirmDeleteUser(user: any): void {
        Swal.fire({
            title: 'Are you sure?',
            text: `Do you want to remove ${user.username}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                this.userManagementService
                    .deleteUser(user.id)
                    .then(() => {
                        Swal.fire('Deleted!', 'The user has been deleted.', 'success');
                        this.loadUsers();
                        this.notificationService
                            .createNotification({
                                tableName: 'users',
                                message: `User : ${user.firstName} ${user.lastName} has been deleted`,
                                creationTime: new Date().toISOString(),
                                expirationTime: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
                            })
                            .subscribe(
                                (response) => console.log('Notification created successfully:', response),
                                (error) => console.error('Error creating notification:', error)
                            );

                        this.logService.logAction(
                            this.userProfile?.id!,
                            `${this.userProfile?.email}`,
                            this.userSession?.id!,
                            this.userSession?.ipAddress!,
                            this.userSession?.start!,
                            this.userSession?.lastAccess!,
                            this.calculateTimeActive(this.userSession?.start),
                            'User deleted',
                            `User ${user.firstName} ${user.lastName} has been deleted`,
                            'user'
                        );

                        this.users = this.users.filter((u) => u.id !== user.id);
                    })
                    .catch((error) => {
                        Swal.fire('Error', `Failed to delete user: ${error.error?.error_description}`, 'error');
                    });
            }
        });
    }
    async loadUserProfile(): Promise<void> {
        try {
            this.userProfile = await this.keycloakService.loadUserProfile();
        } catch (error) {
            console.error('Failed to load user profile:', error);
            this.notificationService.showError('Failed to load user profile. Please try again later.');
        }
    }

    formatTimestamp(timestamp: number): string | null {
        return this.datePipe.transform(new Date(timestamp), 'medium');
    }

    calculateTimeActive(start: number): string {
        if (!start) return 'N/A'; // Handle cases where start time is not available

        const now = Date.now();
        const duration = now - start;
        const seconds = Math.floor((duration / 1000) % 60);
        const minutes = Math.floor((duration / (1000 * 60)) % 60);
        const hours = Math.floor((duration / (1000 * 60 * 60)) % 24);

        return `${hours}h ${minutes}m ${seconds}s`;
    }

    async fetchActiveSessions(): Promise<void> {
        try {
            this.accessToken = await this.keycloakService.getToken();
            this.keycloakService.getActiveSessions().subscribe(
                (sessions) => {
                    const activeUserIds = sessions.map((session: any) => session.userId);

                    this.dataSource.data = this.dataSource.data.map((user: any) => {
                        const session = sessions.find((session: any) => session.userId === user.id);

                        return {
                            ...user,
                            isActive: activeUserIds.includes(user.id),
                            sessionId: session ? session.id : null,
                            ipAddress: session ? session.ipAddress : null,
                            lastAccess: session ? session.lastAccess : null,
                            start: session ? session.start : null, // Store the start time only
                        };
                    });

                    this.sortAndPaginateUsers();
                },
                (error) => console.error('Error fetching sessions:', error)
            );
        } catch (error) {
            console.error('Error fetching admin token:', error);
            this.notificationService.showError('Failed to fetch active sessions. Please try again later.');
        }
    }

    sortAndPaginateUsers(): void {
        this.dataSource.data.sort((a: any, b: any) => b.isActive - a.isActive);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.sortingDataAccessor = (item, property) => {
            switch (property) {
                case 'createdTimestamp':
                    return new Date(item[property]).getTime();
                default:
                    return item[property];
            }
        };
    }

    onRowClick(row: any): void {
        const dialogRef = this.dialog.open(UserDetailsDialogComponent, {
            data: {
                title: 'User Details',
                message: `
                    <div class="user-details">
                        <div class="detail-row">
                            <span class="detail-label">ID:</span>
                            <span class="detail-value">${row.id}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Username:</span>
                            <span class="detail-value">${row.username}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Email:</span>
                            <span class="detail-value">${row.email}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">First Name:</span>
                            <span class="detail-value">${row.firstName}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Last Name:</span>
                            <span class="detail-value">${row.lastName}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Status:</span>
                            <span class="detail-value">${row.enabled ? 'Enabled' : 'Disabled'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Created At:</span>
                            <span class="detail-value">${this.formatTimestamp(row.createdTimestamp)}</span>
                        </div>
                        ${
                            row.isActive
                                ? `
                            <div class="detail-row">
                                <span class="detail-label">IP Address:</span>
                                <span class="detail-value">${row.ipAddress || 'N/A'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Session Start:</span>
                                <span class="detail-value">${new Date(row.start).toLocaleString()}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Last Access:</span>
                                <span class="detail-value">${new Date(row.lastAccess).toLocaleString()}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Time Active:</span>
                                <span class="detail-value">${this.calculateTimeActive(row.start)}</span>
                            </div>
                        `
                                : ''
                        }
                    </div>
                `,
                icon: {
                    show: true,
                    name: 'heroicons_outline:user-circle',
                    color: 'primary',
                },
                actions: {
                    confirm: {
                        show: true,
                        label: 'Sign Out',
                        color: 'warn',
                    },
                    cancel: {
                        show: true,
                        label: 'Close',
                    },
                },
                dismissible: true,
            },
            width: '600px',
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.signOutUser(row);
            }
        });
    }

    signOutUser(row: any): void {
        this.keycloakService.getPermissionsOfUser(this.userProfile?.id!).subscribe(
            (permissions) => {
                if (permissions.includes('Manage Users')) {
                    Swal.fire({
                        title: 'Are you sure?',
                        text: `Do you want to sign out ${row.username}?`,
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonText: 'Yes, sign out!',
                        cancelButtonText: 'Cancel',
                    }).then((result) => {
                        if (result.isConfirmed) {
                            this.keycloakService.logoutUserSessions(row.id).subscribe(
                                () => {
                                    Swal.fire('Signed Out!', 'The user has been signed out.', 'success');
                                    this.loadUsers();
                                },
                                (error) => {
                                    Swal.fire(
                                        'Error',
                                        `Failed to sign out user: ${error.error?.error_description}`,
                                        'error'
                                    );
                                }
                            );
                        }
                    });
                } else {
                    Swal.fire({
                        title: 'Permission Denied',
                        text: 'You do not have permission to sign out users.',
                        icon: 'error',
                        confirmButtonText: 'OK',
                    });
                    const signOutButton = document.getElementById('signout-button');
                    if (signOutButton) {
                        signOutButton.setAttribute('disabled', 'true');
                    }
                }
            },
            (error) => {
                console.error('Error fetching user permissions:', error);
            }
        );
    }

    openPermissionsDialog(userId: string, userEmail: string): void {
        const dialogRef = this.dialog.open(ManagePermissionsDialogComponent, {
            data: { userId, userEmail }, // Pass userId and userEmail
        });

        dialogRef.afterClosed().subscribe((result) => {
            console.log('Permissions dialog closed:', result);
        });
    }

    viewUserActivities(userId: string): void {
        this.router.navigate(['/user-activities', userId]);
    }
}
