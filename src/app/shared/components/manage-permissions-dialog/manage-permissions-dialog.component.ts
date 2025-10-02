import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatAutocompleteModule } from '@angular/material/autocomplete';

import { KeycloakProfile } from 'keycloak-js';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { PermissionService } from 'app/shared/services/permission.service';
import { LogService } from 'app/shared/services/log.service';
import { NotificationService } from 'app/shared/services/notification.service';

@Component({
  selector: 'app-manage-permissions-dialog',
  standalone: true,
  templateUrl: './manage-permissions-dialog.component.html',
  styleUrls: ['./manage-permissions-dialog.component.css'],
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatTableModule,
    MatCardModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule,
    MatChipsModule,
    MatAutocompleteModule,
    MatRadioModule,
    MatCheckboxModule,
  ],
})
export class ManagePermissionsDialogComponent implements OnInit {
  userId: string;
  userEmail: string = '';
  availablePermissions: { id: string; name: string; selected: boolean }[] = [];
  userPermissions: string[] = [];
  permissionCtrl = new FormControl();
  filteredPermissions: Observable<string[]> = new Observable<string[]>();
  selectable = true;
  removable = true;
  separatorKeysCodes: number[] = [ENTER, COMMA];
  userProfile: KeycloakProfile | null = null;
  userSession: any;
  roles: string[] = [
    'Creator',
    'Modifier',
    'Approver',
    'Common',
    'Security Officer 1',
    'Security Officer 2',
  ];
  categories: string[] = Array.from({ length: 10 }, (_, i) => `CATEGORY ${i}`);
  selectedRole: string = 'Creator';
  selectedType: string = 'MT';
  selectedCategory: string = 'CATEGORY 0';
  newlyAddedPermissions: string[] = [];
  assignCreate = false;
  assignModify = false;
  assignApprove = false;
  assignViewLogs = false;
  pendingPermissions: { permission: string; action: string }[] = [];
  filteredCategories: string[] = [];

  constructor(
    private dialogRef: MatDialogRef<ManagePermissionsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private keycloakService: KeycloakService,
    private permissionService: PermissionService,
    private fb: FormBuilder,
    private logService: LogService,
    private notificationService: NotificationService
  ) {
    this.userId = data.userId; 
    this.userEmail = data.userEmail;// userId is passed via dialog data
  }

  ngOnInit(): void {
    this.permissionService.getPermissions().subscribe(
      permissions => {
        this.availablePermissions = permissions.map(
          (permission: { id: any; name: any }) => ({
            id: permission.id,
            name: permission.name,
          })
        );
        this.filteredPermissions = this.permissionCtrl.valueChanges.pipe(
          startWith(null),
          map((permission: string | null) =>
            permission
              ? this._filter(permission)
              : this.availablePermissions.map(p => p.name)
          )
        );
      },
      error => {
        console.error('Error fetching available permissions:', error);
      }
    );
    this.fetchUserPermissions();
    this.loadUserProfile();
    this.loadUserEmail();
    this.onRoleChange(this.selectedRole); // Load permissions for the default role on initialization
    this.loadPendingPermissions();
    setTimeout(() => {
      this.filterCategories();
  }, 500); 
  }

  fetchUserPermissions(): void {
    this.keycloakService.getPermissionsOfUser(this.userId).subscribe(
      permissions => {
        this.userPermissions = permissions;
      },
      error => {
        console.error('Error fetching user permissions:', error);
      }
    );
  }

  onRoleChange(role: string): void {
    this.filterCategories();
    this.permissionService.getPermissionsByRole(role).subscribe(
      permissions => {
        const roleSpecificPermissions = permissions.map((p: any) => ({
          name: p.permissions,
          selected: this.userPermissions.includes(p.permissions),
        }));

        // Include "View Logs" only if it is not already in userPermissions
        const commonPermissions = this.userPermissions.includes('View Logs')
          ? []
          : [{ name: 'View Logs', selected: false }];

        // Combine role-specific permissions with common permissions
        this.availablePermissions = [
          ...roleSpecificPermissions,
          ...commonPermissions,
        ];
      },
      error => {
        console.error('Error fetching permissions for role:', error);
      }
    );
    
  }

  onPermissionToggle(permission: string, isChecked: boolean): void {
    if (!isChecked) {
      Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to remove the permission "${permission}"?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, remove it!',
        cancelButtonText: 'Cancel',
      }).then(result => {
        if (result.isConfirmed) {
          // Instead of directly removing from Keycloak, save a request for approval
          const request = {
            permission,
            userEmail: this.userEmail,
            createdBy: this.userProfile?.email || '',
            approved: false,
            userId: this.userId,
            action: 'DELETING APPROVAL', // Add action as DELETING APPROVAL
          };

          this.permissionService.createRequest(request).subscribe(
            () => {
              // Inform the user that the request has been saved for approval
              Swal.fire({
                icon: 'info',
                title: 'Permission Deletion Request Saved',
                text: `The permission "${permission}" will be deleted once approved.`,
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
                'Permission deletion requested',
                `User ${this.userProfile?.email} requested deletion of permission "${permission}`,
                'permission'
              );
              this.notificationService
                .createNotification({
                  tableName: 'permissions',
                  message: `Permission "${permission}" for the user "${this.userEmail}" is waiting for deletion approval.`,
                  creationTime: new Date().toISOString(),
                  expirationTime: new Date(
                    new Date().getTime() + 2 * 24 * 60 * 60 * 1000
                  ).toISOString(),
                  link: '/user-management/approve-permissions'
                })
                .subscribe(
                  () => {
                    console.log('Notification created successfully.');
                  },
                  error => {
                    console.error('Error creating notification:', error);
                  }
                );
            },
            error => {
              console.error('Error saving deletion request:', error);
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to submit the deletion request. Please try again.',
              });
            }
          );
        }
      });
    }
  }

  addPermission(): void {
    const selectedPermissions = this.availablePermissions
      .filter(permission => permission.selected)
      .map(permission => {
        return permission.name === 'View Logs'
          ? 'View Logs'
          : `${permission.name.toUpperCase()}_${this.selectedType}_${this.selectedCategory}`;
      });

    selectedPermissions.forEach(permission => {
      if (!this.userPermissions.includes(permission)) {
        this.userPermissions.push(permission);

        this.newlyAddedPermissions.push(permission); // Track as NEW
      }
    });
  }

  saveChanges(): void {
    const newRequests = this.newlyAddedPermissions.map(permission => ({
      permission,
      userEmail: this.userEmail,
      createdBy: this.userProfile?.email || '',
      approved: false,
      userId: this.userId,
      action: 'ADDING APPROVAL',
    }));

    newRequests.forEach(req => {
      this.permissionService.createRequest(req).subscribe(
        () => {
          Swal.fire(
            'Pending Approval',
            'Your permission request is awaiting approval.',
            'info'
          );
          this.logService.logAction(
            this.userProfile?.id!,
            `${this.userProfile?.email}`,
            this.userSession?.id!,
            this.userSession?.ipAddress!,
            this.userSession?.start!,
            this.userSession?.lastAccess!,
            this.calculateTimeActive(this.userSession?.start),
            'Permission approval requested',
            `User ${this.userProfile?.email} requested approval of permission "${req.permission}`,
            'permission'
          );
          this.notificationService
            .createNotification({
              tableName: 'permissions',
              message: `Permission "${req.permission}" for the user "${this.userEmail}" is waiting for approval.`,
              creationTime: new Date().toISOString(),
              expirationTime: new Date(
                new Date().getTime() + 2 * 24 * 60 * 60 * 1000
              ).toISOString(),
              link: '/user-management/approve-permissions'
            })
            .subscribe(
              () => {
                console.log('Notification created successfully.');
              },
              error => {
                console.error('Error creating notification:', error);
              }
            );
          this.dialogRef.close();
        },
        error => {
          console.error('Error sending permission request:', error);
          Swal.fire('Error', 'Failed to submit request.', 'error');
        }
      );
    });
  }

  loadPendingPermissions(): void {
    this.permissionService.getPendingRequestsByUser(this.userEmail).subscribe(
        (requests) => {
            this.pendingPermissions = requests.map((request) => ({
                permission: request.permission,
                action: request.action, 
            })) as { permission: string; action: string }[];
        },
        (error) => {
            console.error('Error fetching pending permissions:', error);
        }
    );
}

  close(): void {
    this.dialogRef.close();
  }

  loadUserEmail(): void {
    this.keycloakService.getUserProfileById(this.userId).subscribe(
      profile => {
        this.userEmail = profile.email ?? '';
      },
      error => {
        console.error('Error fetching user email:', error);
      }
    );
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.availablePermissions
      .map(permission => permission.name)
      .filter(name => name.toLowerCase().includes(filterValue));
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

  async loadUserProfile(): Promise<void> {
    try {
      this.userProfile = await this.keycloakService.loadUserProfile();
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  }

  filterCategories(): void {
    let prefix = '';

    // Determine the prefix based on the selected role and type
    switch (this.selectedRole.toLowerCase()) {
        case 'Creator':
            if (!this.assignCreate) return; // Skip if the checkbox is not checked
            prefix = `CREATION_${this.selectedType}_CATEGORY `;
            break;
        case 'Modifier':
            if (!this.assignModify) return; // Skip if the checkbox is not checked
            prefix = `MODIFICATION_${this.selectedType}_CATEGORY `;
            break;
        case 'Approver':
            if (!this.assignApprove) return; // Skip if the checkbox is not checked
            prefix = `APPROVAL_${this.selectedType}_CATEGORY `;
            break;
        default:
            this.filteredCategories = [...this.categories]; // Reset to all categories
            return;
    }

    console.log('Prefix:', prefix); // Debugging
    console.log('User permissions:', this.userPermissions); // Debugging
    console.log('Pending permissions:', this.pendingPermissions); // Debugging

    // Extract numbers of used categories from current and pending permissions
    const usedCategories = new Set<number>();

    // Check current permissions
    this.userPermissions.forEach((permission) => {
        if (permission.startsWith(prefix)) {
            const match = permission.match(/CATEGORY (\d+)/);
            if (match) {
                usedCategories.add(+match[1]); // Add the category number to the set
            }
        }
    });

    // Check pending permissions
    this.pendingPermissions.forEach((pending) => {
        if (pending.permission.startsWith(prefix) && pending.action === 'WAITING FOR ADDING APPROVAL') {
            const match = pending.permission.match(/CATEGORY (\d+)/);
            if (match) {
                usedCategories.add(+match[1]); // Add the category number to the set
            }
        }
    });

    console.log('Used categories:', Array.from(usedCategories)); // Debugging

    // Filter out used categories from the dropdown list
    this.filteredCategories = this.categories.filter((category) => {
        const match = category.match(/CATEGORY (\d+)/);
        return match && !usedCategories.has(+match[1]); // Keep only unused categories
    });

    console.log('Filtered categories:', this.filteredCategories); // Debugging
  }
  
}
