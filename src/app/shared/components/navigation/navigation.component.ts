import {
  Component,
  inject,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AsyncPipe } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { MatMenuModule } from '@angular/material/menu';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';
import { KeycloakService } from '@services/keycloak.service';
import { KeycloakProfile } from 'keycloak-js';
import { CommonModule } from '@angular/common';
import { NotificationComponent } from '../notification/notification.component';
import { NotificationService } from '@services/notification.service';
import { LicenseService } from '@services/license.service';
import Swal from 'sweetalert2';
import { MatDialog } from '@angular/material/dialog';
import { UnlockModuleDialogComponent } from '@components/unlock-module-dialog/unlock-module-dialog.component';
import { NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css'],
  standalone: true,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    AsyncPipe,
    MatMenuModule,
    RouterLink,
    RouterOutlet,
    MatExpansionModule,
    CommonModule,
    NotificationComponent,
  ],
})
export class NavigationComponent implements OnInit {
  @ViewChild('drawer') drawer!: MatSidenav;
  private breakpointObserver = inject(BreakpointObserver);
  userProfile: KeycloakProfile | null = null;
  isAdmin: boolean = false;
  notifications_number: any = 0;
  packageType: string = '';
  validUntil: string | null = null;
  daysLeft: number = 0;
  isActivated: boolean = false;
  permissions: string[] = [];
  showNotifications = false;

  notificationCount = 3;
  unlockedFeatures: string[] = [];
  isAdminCreated: boolean = false;
  private currentRoute: string = '';

  constructor(
    private readonly keycloakService: KeycloakService,
    private notificationService: NotificationService,
    private licenseService: LicenseService,
    private router: Router,
    private dialog: MatDialog
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.currentRoute = event.url;
      }
    });
  }

  isHandset$: Observable<boolean> = this.breakpointObserver
    .observe(Breakpoints.Handset)
    .pipe(
      map(result => result.matches),
      shareReplay()
    );

  async ngOnInit(): Promise<void> {
    await this.loadUserProfile();
    this.checkAdminRole();
    this.notificationService.getAllNotifications().subscribe(notifications => {
      this.notifications_number = notifications.filter(
        n => n.read === false
      ).length;
    });
    this.loadActivationAttributes();
    this.loadUserPermissions();
    this.isCreatedByAdmin().subscribe(createdByAdmin => {
      console.log('User created by admin:', createdByAdmin);
    });
    this.isCreatedByAdmin().subscribe(result => {
      this.isAdminCreated = result;
    });
  }

  async loadUserProfile(): Promise<void> {
    try {
      this.userProfile = await this.keycloakService.loadUserProfile();
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  }

  async checkAdminRole(): Promise<void> {
    try {
      this.isAdmin = this.keycloakService.hasRealmRole('ROLE_ADMIN');
    } catch (error) {
      console.error('Failed to check admin role:', error);
    }
  }
  getCurrentLogo(): string {
    if (this.currentRoute.startsWith('/translations')) {
      return 'assets/BIConverter.png';
    } else if (this.currentRoute.startsWith('/reporting')) {
      return 'assets/BIStats.png';
    }
    return 'assets/BIFinancial.png'; // default logo
  }

  getCurrentLogoAlt(): string {
    if (this.currentRoute.startsWith('/translations')) {
      return 'assets/BIConverter.png';
    } else if (this.currentRoute.startsWith('/reporting')) {
      return 'assets/BIStats.png';
    }
    return 'assets/BIFinancial.png';
  }
  logout(): void {
    console.log('Logging out...');
    this.keycloakService.logout();
  }

  accountManagement(): void {
    console.log('Account details...');
    this.keycloakService.accountManagement();
  }

  toggleNotifications() {
    console.log('Clicked on notification icon!');
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.markNotificationsAsRead();
    }
  }

  markNotificationsAsRead() {
    this.notificationService.markAllAsRead().subscribe(
      () => {
        console.log('All notifications marked as read');
        this.notifications_number = 0;
      },
      error => {
        console.error('Error marking notifications as read:', error);
      }
    );
  }

  async loadActivationAttributes(): Promise<void> {
    try {
      const attributes = await this.licenseService
        .loadActivationAttributes()
        .toPromise();
      this.packageType = attributes.packageType;
      this.validUntil = attributes.validUntil;
      this.isActivated = attributes.isActivated;
      this.unlockedFeatures = attributes.unlockedFeatures || [];
      if (this.validUntil) {
        const validUntilDate = new Date(this.validUntil);
        const currentDate = new Date();
        this.daysLeft = Math.ceil(
          (validUntilDate.getTime() - currentDate.getTime()) /
            (1000 * 3600 * 24)
        ); // Calculate days left
      }
    } catch (error) {
      console.error('Error loading activation attributes:', error);
    }
  }

  isModuleEnabled(module: string): boolean {
    if (!this.isActivated) return false;
    switch (this.packageType) {
      case 'Premium':
        return true;
      case 'Standard':
        return (
          module !== 'Directory' &&
          module !== 'MessageCreation' &&
          module !== 'Translations'
        );
      case 'Basic':
        return module === 'Messages' || module === 'Reporting';
      default:
        return false;
    }
  }
  isFeatureUnlocked(feature: string): boolean {
    return this.unlockedFeatures.includes(feature);
  }

  loadUserPermissions(): void {
    if (this.userProfile?.id) {
      this.keycloakService.getPermissionsOfUser(this.userProfile.id).subscribe(
        permissions => {
          this.permissions = permissions;
          console.log('User permissions:', this.permissions);
        },
        error => {
          console.error('Error fetching user permissions:', error);
        }
      );
    } else {
      console.error('User profile is not loaded, cannot fetch permissions.');
    }
  }

  hasPermission(permission: string): boolean {
    return this.permissions.includes(permission);
  }

  checkPermissionAndNavigate(permission: string, route: string): void {
    if (this.hasPermission(permission)) {
      this.router.navigate([route]);
    } else {
      Swal.fire({
        title: 'Permission Denied',
        text: `You do not have permission to access ${permission}.`,
        icon: 'error',
        confirmButtonText: 'OK',
      });
    }
  }

  navigateToApprovalCenter(): void {
    const userId = this.userProfile?.id;  
    if (!userId) {
      console.error('User ID is undefined.');
      return;
    }
    this.keycloakService.getPermissionsOfUser(userId).subscribe({
      next: (permissions) => {
        const hasApprovalPermission = permissions.some((permission) =>
          permission.startsWith('APPROVAL')
        );

        if (hasApprovalPermission) {
          this.router.navigate(['/approve-message']);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Access Denied',
            text: 'You do not have the required permissions to access the Approval Center.',
          });
        }
      },
      error: (error) => {
        console.error('Error fetching user permissions:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'An error occurred while checking your permissions. Please try again later.',
        });
      },
    });
  }
  navigateToCreateMessage(): void {
    const userId = this.userProfile?.id;  
    if (!userId) {
      console.error('User ID is undefined.');
      return;
    }
    this.keycloakService.getPermissionsOfUser(userId).subscribe({
      next: (permissions) => {
        const hasCreationPermission = permissions.some((permission) =>
          permission.startsWith('CREATION')
        );

        if (hasCreationPermission) {
          this.router.navigate(['/mt-message']);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Access Denied',
            text: 'You do not have the required permissions to create a message.',
          });
        }
      },
      error: (error) => {
        console.error('Error fetching user permissions:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'An error occurred while checking your permissions. Please try again later.',
        });
      },
    });
  }

  navigateToModifyMessage(): void {
    const userId = this.userProfile?.id;  
    if (!userId) {
      console.error('User ID is undefined.');
      return;
    }
    this.keycloakService.getPermissionsOfUser(userId).subscribe({
      next: (permissions) => {
        const hasModificationPermission = permissions.some((permission) =>
          permission.startsWith('MODIFICATION')
        );

        if (hasModificationPermission) {
          this.router.navigate(['/modify-message']);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Access Denied',
            text: 'You do not have the required permissions to modify a message.',
          });
        }
      },
      error: (error) => {
        console.error('Error fetching user permissions:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'An error occurred while checking your permissions. Please try again later.',
        });
      },
    });
  }




  requestUnlock(module: string) {
    const dialogRef = this.dialog.open(UnlockModuleDialogComponent, {
      width: '500px',
      data: { moduleName: module, userId: this.userProfile?.id || '' },
    });

    dialogRef.afterClosed().subscribe(unlocked => {
      if (unlocked) {
        this.unlockedFeatures.push(module);
      }
    });
  }

  isCreatedByAdmin(): Observable<boolean> {
    const userId = this.userProfile?.id;
    if (!userId) {
      return of(false); // Handle undefined userId
    }

    return this.keycloakService.getUserProfileById(userId).pipe(
      map(profile => {
        const createdBy = profile?.attributes?.['createdBy'];
        console.log('CreatedBy attribute:', createdBy);

        const createdByValue = Array.isArray(createdBy)
          ? createdBy[0]
          : createdBy;
        console.log('CreatedBy value:', createdByValue);
        return createdByValue === 'keycloak-admin';
      }),
      catchError(error => {
        console.error('Error fetching user profile by ID:', error);
        return of(false);
      })
    );
  }

  toggleDrawer(): void {
    this.drawer.toggle();
  }
}
