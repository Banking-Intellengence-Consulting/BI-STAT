import { Component, OnInit, ViewChild } from '@angular/core';

import { CommonModule, DatePipe } from '@angular/common';
import Swal from 'sweetalert2';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { CdkScrollable } from '@angular/cdk/scrolling';
import { RouterLink } from '@angular/router';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { LogService } from 'app/shared/services/log.service';
import { NotificationService } from 'app/shared/services/notification.service';
import { UserManagementService } from 'app/shared/services/user-management.service';
import { KeycloakProfile } from 'keycloak-js';

@Component({
    selector: 'app-user-approval',
    templateUrl: './user-approval.component.html',
    standalone: true,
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
    styleUrls: ['./user-approval.component.css'],
    providers: [DatePipe],
})
export class UserApprovalComponent implements OnInit {
    all_users: any[] = [];
    loggedInUserEmail: string | null | undefined = null;
    displayedColumns: string[] = [
        'username',
        'email',
        'firstName',
        'lastName',
        'createdTimestamp',
        'createdBy',
        'actions',
    ];
    userProfile: KeycloakProfile | null = null;
    dataSource = new MatTableDataSource<any>([]);
    userSession: any;
    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    constructor(
        private readonly keyclockService: KeycloakService,
        private readonly datePipe: DatePipe,
        private readonly userManagementService: UserManagementService,
        private readonly notificationService: NotificationService,
        private readonly logService: LogService
    ) {}

    ngOnInit(): void {
        this.getUsers();
        this.loadLoggedInUser();
        this.showNotification();
    }

    onRowClick(row: any): void {
        alert('Row clicked: ' + JSON.stringify(row));
    }

    async loadLoggedInUser(): Promise<void> {
        try {
            const profile = await this.keyclockService.loadUserProfile();
            console.log('Logged-in user profile:', profile);
            this.loggedInUserEmail = profile.email;
        } catch (error) {
            console.error('Failed to load logged-in user profile:', error);
        }
    }

    isCreator(user: any): boolean {
        return user.attributes.createdBy[0] === this.loggedInUserEmail;
    }

    trackById(index: number, user: any): string {
        return user.id;
    }

    async getUsers(): Promise<void> {
        try {
            const token = await this.keyclockService.getToken();
            const response = await fetch(
                'http://localhost:8082/admin/realms/Swift/users',
                {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch users');
            }

            const data = await response.json();
            console.log('Users:', data);
            const filteredUsers = data.filter((user: any) => !user.enabled);

            this.dataSource = new MatTableDataSource(filteredUsers);
            this.dataSource.paginator = this.paginator;
            this.dataSource.sort = this.sort;
            this.dataSource.sortingDataAccessor = (item, property) => {
                switch (property) {
                    case 'createdTimestamp':
                        return new Date(item[property]).getTime();
                    case 'createdBy':
                        return item.attributes[property][0];
                    default:
                        return item[property];
                }
            };
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    }

    formatTimeStamp(timestamp: number): string | null {
        return this.datePipe.transform(new Date(timestamp), 'medium');
    }

    async approveUser(user: any): Promise<void> {
        Swal.fire({
            title: 'Are you sure?',
            text: `Do you want to approve ${user.username}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, approve it!',
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await this.userManagementService.enableUser(user);
                    await this.getUsers();
                    Swal.fire(
                        'Approved!',
                        `${user.username} has been approved.`,
                        'success'
                    );
                    this.logService.logAction(
                        this.userProfile?.id!,
                        `${this.userProfile?.email}`,
                        this.userSession?.id!,
                        this.userSession?.ipAddress!,
                        this.userSession?.start!,
                        this.userSession?.lastAccess!,
                        this.calculateTimeActive(this.userSession?.start),
                        'User approved',
                        `User ${user.firstName} ${user.lastName} has been approved`,
                        'user'
                    );
                    this.notificationService
                        .createNotification({
                            tableName: 'users',
                            message: `User : ${user.firstName} ${user.lastName} has been approved successfully`,
                            creationTime: new Date().toISOString(),
                            expirationTime: new Date(
                                new Date().getTime() + 2 * 24 * 60 * 60 * 1000
                            ).toISOString(),
                        })
                        .subscribe(
                            (response) =>
                                console.log(
                                    'Notification created successfully:',
                                    response
                                ),
                            (error) =>
                                console.error(
                                    'Error creating notification:',
                                    error
                                )
                        );
                } catch (error) {
                    console.error('Failed to approve user:', error);
                    Swal.fire(
                        'Error!',
                        `Failed to approve ${user.username}.`,
                        'error'
                    );
                }
            }
        });
    }
    showNotification() {
        if (this.all_users.length == 0) {
            this.notificationService.triggerGlobalNotification(
                'Users waiting for approval!',
                'warning'
            );
        }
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
}
