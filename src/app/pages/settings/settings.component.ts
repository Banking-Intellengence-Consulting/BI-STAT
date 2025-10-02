import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatRadioGroup, MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatDrawer, MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FuseMediaWatcherService } from '@fuse/services/media-watcher';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { LicenseService } from 'app/shared/services/license.service';
import { SftpConfig, SftpFile, SftpService } from 'app/shared/services/sftp.service';
import { SweetAlertService } from 'app/shared/services/sweet-alert.service';
import { MxMessageService, Email } from 'app/shared/services/mx-message.service';

import { saveAs } from 'file-saver';
import { Subject, takeUntil } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatCardModule,
        MatSlideToggleModule,
        MatSidenavModule,
        MatIconModule,
        MatTableModule,
        MatTooltipModule,
        MatPaginatorModule,
        MatSortModule,
        MatRadioModule,
        MatRadioGroup,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatCardModule,
        MatSlideToggleModule,
        MatSidenavModule,
        MatIconModule,
        MatMenuModule,
    ],
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.css'],
})
export class SettingsComponent implements OnInit, OnDestroy {
    @ViewChild('drawer') drawer: MatDrawer;
    drawerMode: 'over' | 'side' = 'side';
    drawerOpened: boolean = true;
    panels: any[] = [];
    selectedPanel: string = 'account';
    accessToken: string = '';
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    // User Account Details
    userRoles: string[] = [];
    userPermissions: string[] = [];
    accountStatus: string = '';
    createdBy: string = '';
    firstName: string = '';
    lastName: string = '';
    email: string = '';
    isActivated: boolean = false;
    unlockedFeatures: string[] = [];
    createdAt: string = '';
    approvedBy: string = '';

    // Password Policy related properties
    policies: { name: string; value: number | boolean }[] = [];
    availablePolicies: { name: string; value: number | boolean }[] = [];
    selectedPolicy: any = '';
    allPolicies = [
        { name: 'length', value: 8 },
        { name: 'digits', value: 1 },
        { name: 'lowerCase', value: 1 },
        { name: 'upperCase', value: 1 },
        { name: 'specialChars', value: 1 },
        { name: 'forceExpiredPasswordChange', value: 90 },
        { name: 'passwordHistory', value: 3 },
        { name: 'notUsername', value: true },
        { name: 'notEmail', value: true },
    ];

    // Session Management
    sessions: any[] = [];
    filteredSessions: any[] = [];
    sessionStatusFilter: 'all' | 'active' | 'inactive' = 'all';
    sessionSearch: string = '';

    // Session Configuration
    sessionConfig = {
        ssoSessionIdleTimeout: 1800, // 30 minutes in seconds
        ssoSessionMaxLifespan: 43200, // 12 hours in seconds
        offlineSessionIdleTimeout: 2592000, // 30 days in seconds
        offlineSessionMaxLifespan: 2592000, // 30 days in seconds
        accessTokenLifespan: 300, // 5 minutes in seconds
        accessTokenMaxLifespan: 3600, // 1 hour in seconds
    };

    // License related properties
    activationKey: string = '';
    errorMessage: string = '';
    successMessage: string = '';
    packageType: string = '';
    validUntil: string = '';
    daysLeft: number = 0;

    // Account form
    accountForm: UntypedFormGroup;

    // Plan features for Basic, Standard, Premium
    planFeatures = [
        { name: 'Unlimited projects', Basic: true, Standard: true, Premium: true },
        { name: 'Unlimited storage', Basic: false, Standard: true, Premium: true },
        { name: 'Custom domain support', Basic: false, Standard: true, Premium: true },
        { name: 'Dedicated hardware', Basic: false, Standard: false, Premium: true },
        { name: 'Priority support', Basic: false, Standard: true, Premium: true },
    ];
    newLicenseRecurring = 'monthly';
    availableModules = ['Analytics', 'Team Management', 'SSO', 'Custom Reports'];
    selectedModule = '';

    activationAction = 'activate'; // 'activate' or 'unlock'

    // Calendar related properties
    weekends: boolean[] = [true, false, false, false, false, false, true]; // Sunday to Saturday
    weekDays: string[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    nonWorkingDays: Date[] = [];
    selectedDate: Date | null = null;
    calendarView: 'month' | 'year' = 'month';
    currentMonth: Date = new Date();
    holidays: { date: Date; name: string }[] = [];

    // SFTP Configuration
    sftpConfig: SftpConfig = {
        host: '',
        port: 22,
        username: '',
        password: '',
        // MT Directories
        mtIncomingDirectory: '', // MT Incoming
        mtOutgoingDirectory: '', // MT Outgoing
        mtConvertedIncomingDirectory: '', // MT Converted Incoming
        mtConvertedOutgoingDirectory: '', // MT Converted Outgoing
        // MX Directories
        mxIncomingDirectory: '', // MX Incoming
        mxOutgoingDirectory: '', // MX Outgoing
        mxConvertedIncomingDirectory: '', // MX Converted Incoming
        mxConvertedOutgoingDirectory: '', // MX Converted Outgoing
        // Settings
        autoConvert: true,
        storeRje: true,
    };

    // File Management
    currentPath: string = '';
    currentFiles: SftpFile[] = [];
    selectedFile: SftpFile | null = null;
    fileView: 'grid' | 'list' = 'grid';
    sortBy: 'name' | 'size' | 'modifiedAt' = 'name';
    sortDirection: 'asc' | 'desc' = 'asc';
    private destroy$ = new Subject<void>();

    // Archive Settings
    archiveSettings = {
        enabled: true,
        duration: {
            value: 7,
            unit: 'days',
        },
        mtIncomingArchive: '',
        mtConvertedArchive: '',
        mxIncomingArchive: '',
        mxConvertedArchive: '',
    };

    emails: Email[] = [];
    newEmail: Email = {
        id: 0,
        fullname: '',
        email: '',
        company: ''
    };

    private readonly API_BASE_URL = 'http://localhost:5000/api';

    constructor(
        private readonly keycloakService: KeycloakService,
        private readonly licenseService: LicenseService,
        private readonly _fuseMediaWatcherService: FuseMediaWatcherService,
        private readonly _formBuilder: UntypedFormBuilder,
        private sftpService: SftpService,
        private sweetAlert: SweetAlertService,
        private http: HttpClient,
        private mxMessageService: MxMessageService
    ) {}

    ngOnInit() {
        // Setup available panels
        this.panels = [
            {
                id: 'account',
                icon: 'heroicons_outline:user-circle',
                title: 'Account',
                description: 'Manage your public profile and private information',
            },
            {
                id: 'security',
                icon: 'heroicons_outline:lock-closed',
                title: 'Security',
                description: 'Manage your password and security preferences',
            },
            {
                id: 'sessions',
                icon: 'heroicons_outline:clock',
                title: 'Sessions',
                description: 'Manage your active sessions and security settings',
            },
            {
                id: 'plan-billing',
                icon: 'heroicons_outline:credit-card',
                title: 'Plan & Billing',
                description: 'Manage your subscription plan and billing information',
            },
            {
                id: 'calendar',
                icon: 'heroicons_outline:calendar',
                title: 'Calendar',
                description: 'Manage working days and holidays',
            },
            {
                id: 'sftp',
                icon: 'heroicons_outline:server',
                title: 'SFTP Configuration',
                description: 'Configure SFTP server settings and manage messages',
            },
            {
                id: 'archive',
                icon: 'heroicons_outline:archive-box',
                title: 'Archive Settings',
                description: 'Configure automatic file archiving settings',
            },
            {
                id: 'messages',
                icon: 'heroicons_outline:envelope',
                title: 'Messages settings',
                description: 'Configure message settings and preferences',
            }
        ];

        // Subscribe to media changes
        this._fuseMediaWatcherService.onMediaChange$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(({ matchingAliases }) => {
                if (matchingAliases.includes('lg')) {
                    this.drawerMode = 'side';
                    this.drawerOpened = true;
                } else {
                    this.drawerMode = 'over';
                    this.drawerOpened = false;
                }
            });

        // Initialize password policies
        this.availablePolicies = [...this.allPolicies];
        this.keycloakService.getPasswordPolicies().subscribe((response) => {
            if (response.passwordPolicy) {
                this.policies = response.passwordPolicy.split(' and ').map((policy: string) => {
                    const [name, value] = policy.split('(');
                    return { name, value: parseInt(value.replace(')', ''), 10) || 0 };
                });
                this.updateAvailablePolicies();
            }
        });

        // Load sessions if session-management panel is selected
        this.loadSessions();

        // Load license information
        this.loadLicenseInfo();

        // Initialize account form
        this.accountForm = this._formBuilder.group({
            name: [''],
            email: [''],
            phone: [''],
            country: [''],
            language: [''],
        });

        // Load user account details
        this.loadUserAccountDetails();

        this.loadSessionConfig();
        this.loadSftpConfig();
/*         this.loadEmails(); */
    }

    // Password Policy methods
    addPolicy() {
        if (this.selectedPolicy && !this.policies.some((p) => p.name === this.selectedPolicy.name)) {
            this.policies.push({
                name: this.selectedPolicy.name,
                value: this.selectedPolicy.value,
            });
            this.updateAvailablePolicies();
            this.selectedPolicy = '';
        }
    }

    removePolicy(index: number) {
        Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                this.policies.splice(index, 1);
                this.updateAvailablePolicies();

                Swal.fire('Deleted!', 'The policy has been removed.', 'success');
            }
        });
    }

    updateAvailablePolicies() {
        this.availablePolicies = this.allPolicies.filter(
            (policy) => !this.policies.some((p) => p.name === policy.name)
        );
    }

    increaseValue(index: number) {
        if (typeof this.policies[index].value === 'number') {
            this.policies[index].value++;
        }
    }

    decreaseValue(index: number) {
        if (typeof this.policies[index].value === 'number' && this.policies[index].value > 0) {
            this.policies[index].value--;
        }
    }

    savePolicies() {
        const updatedPolicies = this.policies.map((p) => `${p.name}(${p.value})`);
        this.keycloakService.updatePasswordPolicies(updatedPolicies).subscribe((response) => {
            console.log('Password policies updated:', response);
            Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: 'Policies updated successfully!',
                confirmButtonText: 'OK',
            });
        });
    }

    getPolicyIcon(name: string): string {
        const map: { [key: string]: string } = {
            length: 'heroicons_solid:key',
            digits: 'heroicons_solid:hashtag',
            lowerCase: 'heroicons_solid:arrow-down',
            upperCase: 'heroicons_solid:arrow-up',
            specialChars: 'heroicons_solid:sparkles',
            forceExpiredPasswordChange: 'heroicons_solid:calendar-days',
            passwordHistory: 'heroicons_solid:clock',
            notUsername: 'heroicons_solid:user-minus',
            notEmail: 'heroicons_solid:envelope',
        };
        return map[name] || 'heroicons_solid:cog';
    }
    resetPolicies() {
        this.policies = [
            { name: 'length', value: 8 },
            { name: 'digits', value: 1 },
            { name: 'lowerCase', value: 1 },
            { name: 'upperCase', value: 1 },
            { name: 'specialChars', value: 0 },
            { name: 'forceExpiredPasswordChange', value: 365 },
            { name: 'passwordHistory', value: 0 },
        ];

        this.policies = this.policies.filter((policy) => policy.name !== 'notUsername' && policy.name !== 'notEmail');

        this.updateAvailablePolicies();
        Swal.fire({
            icon: 'info',
            title: 'Reset',
            text: 'Policies have been reset to default values.',
            confirmButtonText: 'OK',
        });
    }

    // Session Management methods
    loadSessions() {
        this.keycloakService.getActiveSessions().subscribe((sessions) => {
            console.log('Raw sessions:', sessions);
            this.sessions = sessions.map((session: any) => ({
                ...session,
                timeActive: this.calculateTimeActive(session.start),
                status: session.active ? 'active' : 'inactive',
            }));
            this.applySessionFilters();
        });
    }

    applySessionFilters() {
        this.filteredSessions = this.sessions.filter((session) => {
            const matchesStatus = this.sessionStatusFilter === 'all' || session.status === this.sessionStatusFilter;
            const matchesSearch =
                !this.sessionSearch ||
                (session.userId && session.userId.toLowerCase().includes(this.sessionSearch.toLowerCase())) ||
                (session.username && session.username.toLowerCase().includes(this.sessionSearch.toLowerCase()));
            return matchesStatus && matchesSearch;
        });
        console.log('Filtered sessions:', this.filteredSessions);
    }

    onSessionStatusFilterChange(status: 'all' | 'active' | 'inactive') {
        this.sessionStatusFilter = status;
        this.applySessionFilters();
    }

    onSessionSearchChange(search: string) {
        this.sessionSearch = search;
        this.applySessionFilters();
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

    logoutSession(userId: string) {
        Swal.fire({
            title: 'Are you sure?',
            text: 'This will sign you out from this session',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, sign out',
        }).then((result) => {
            if (result.isConfirmed) {
                this.keycloakService.logoutUserSessions(userId).subscribe(
                    () => {
                        this.loadSessions();
                        Swal.fire('Signed out!', 'You have been signed out from this session.', 'success');
                    },
                    (error) => {
                        console.error('Error signing out:', error);
                        Swal.fire('Error', 'Failed to sign out from this session', 'error');
                    }
                );
            }
        });
    }

    saveSessionConfig() {
        // Here you would typically call your backend API to save the session configuration
        Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: 'Session configuration updated successfully!',
            confirmButtonText: 'OK',
        });
    }

    // License methods
    loadLicenseInfo() {
        this.licenseService.loadActivationAttributes().subscribe((data) => {
            this.packageType = data.packageType;
            this.validUntil = data.validUntil;
            if (this.validUntil) {
                const validUntilDate = new Date(this.validUntil);
                const now = new Date();
                this.daysLeft = Math.ceil((validUntilDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            }
        });
    }

    activateLicense() {
        this.licenseService.getAllActivationKeys().subscribe(
            (keys) => {
                const validKey = keys.find((key) => key.key === this.activationKey);

                if (validKey) {
                    if (validKey.used) {
                        this.errorMessage = 'This activation key has already been used.';
                        return;
                    }

                    const now = new Date();
                    const validUntil = new Date(validKey.validUntil);

                    if (now < validUntil) {
                        const packageType = validKey.key.split('-')[0];

                        this.licenseService.updateActivationAttributes(packageType).subscribe(
                            () => {
                                this.licenseService.activateKey(this.activationKey).subscribe(
                                    () => {
                                        this.successMessage = `Activation successful! Package: ${packageType} activated.`;
                                        this.loadLicenseInfo();
                                        setTimeout(() => {
                                            this.successMessage = '';
                                        }, 3000);
                                    },
                                    (error) => {
                                        this.errorMessage = 'Failed to mark key as used.';
                                        console.error(error);
                                    }
                                );
                            },
                            (error) => {
                                this.errorMessage = 'Activation failed. Please contact support.';
                                console.error(error);
                            }
                        );
                    } else {
                        this.errorMessage = 'Activation key has expired.';
                    }
                } else {
                    this.errorMessage = 'Invalid activation key. Please try again.';
                }
            },
            (error) => {
                this.errorMessage = 'Error checking activation key. Please try again later.';
                console.error(error);
            }
        );
    }

    // Navigation methods
    goToPanel(panel: string): void {
        this.selectedPanel = panel;
        if (this.drawerMode === 'over') {
            this.drawer.close();
        }
    }

    getPanelInfo(id: string): any {
        return this.panels.find((panel) => panel.id === id);
    }

    trackByFn(index: number, item: any): any {
        return item.id || index;
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
        this.destroy$.next();
        this.destroy$.complete();
        this.sftpService.stopMonitoring().subscribe();
    }

    getPolicyDisplayName(name: string): string {
        const map: { [key: string]: string } = {
            length: 'Minimum Length',
            digits: 'Digits Required',
            lowerCase: 'Lowercase Letters',
            upperCase: 'Uppercase Letters',
            specialChars: 'Special Characters',
            forceExpiredPasswordChange: 'Force Password Change (days)',
            passwordHistory: 'Password History',
            notUsername: 'Not Username',
            notEmail: 'Not Email',
        };
        return map[name] || name;
    }

    getPolicyDescription(name: string): string {
        const map: { [key: string]: string } = {
            length: 'Minimum number of characters required.',
            digits: 'Minimum number of digits required.',
            lowerCase: 'Minimum number of lowercase letters required.',
            upperCase: 'Minimum number of uppercase letters required.',
            specialChars: 'Minimum number of special characters required.',
            forceExpiredPasswordChange: 'Force users to change password after X days.',
            passwordHistory: 'Number of previous passwords disallowed.',
            notUsername: 'Password cannot be the same as username.',
            notEmail: 'Password cannot be the same as email.',
        };
        return map[name] || '';
    }

    getPlanPrice(plan: string, recurring: string): string {
        const prices = {
            Basic: { monthly: '$5', yearly: '$4' },
            Standard: { monthly: '$15', yearly: '$12' },
            Premium: { monthly: '$30', yearly: '$24' },
        };
        return prices[plan] ? prices[plan][recurring] : '-';
    }

    onActivationActionChange(action: string) {
        this.activationAction = action;
    }

    loadUserAccountDetails() {
        this.keycloakService.loadUserProfile().then((profile) => {
            if (profile) {
                console.log(profile);
                this.firstName = profile.firstName || '';
                this.lastName = profile.lastName || '';
                this.email = profile.email || '';
                // Get user roles
                this.userRoles = this.keycloakService.getUserRoles();

                // Get user permissions
                this.keycloakService.getPermissionsOfUser(profile.id).subscribe((permissions) => {
                    this.userPermissions = permissions;
                });

                // Get additional user details
                this.keycloakService.getUsersProfileById(profile.id).then((userDetails: any) => {
                    if (userDetails) {
                        this.accountStatus = userDetails.enabled ? 'Active' : 'Inactive';
                        this.createdBy = userDetails.attributes?.createdBy || 'N/A';
                        this.isActivated = userDetails.emailVerified || false;
                        this.unlockedFeatures = userDetails.attributes?.unlockedFeatures || [];
                        this.createdAt = userDetails.createdTimestamp
                            ? new Date(userDetails.createdTimestamp).toLocaleString()
                            : 'N/A';
                        this.approvedBy = userDetails.attributes?.approvedBy || 'N/A';
                    }
                });
            }
        });
    }

    // Calendar methods
    toggleWeekend(dayIndex: number): void {
        // Create a new array to trigger change detection
        const newWeekends = [...this.weekends];
        newWeekends[dayIndex] = !newWeekends[dayIndex];
        this.weekends = newWeekends;
        this.saveCalendarSettings();
    }

    addNonWorkingDay(date: Date, name: string): void {
        this.holidays.push({ date, name });
        this.saveCalendarSettings();
    }

    removeNonWorkingDay(date: Date): void {
        this.holidays = this.holidays.filter((h) => h.date.getTime() !== date.getTime());
        this.saveCalendarSettings();
    }

    saveCalendarSettings(): void {
        // Here you would typically save to your backend
        const settings = {
            weekends: this.weekends,
            holidays: this.holidays,
        };
        console.log('Saving calendar settings:', settings);
        // Add your API call here
    }

    isWeekend(date: Date): boolean {
        const dayIndex = date.getDay(); // 0 = Sunday, 6 = Saturday
        return this.weekends[dayIndex];
    }

    isHoliday(date: Date): boolean {
        return this.holidays.some(
            (h) =>
                h.date.getFullYear() === date.getFullYear() &&
                h.date.getMonth() === date.getMonth() &&
                h.date.getDate() === date.getDate()
        );
    }

    getHolidayName(date: Date): string | null {
        const holiday = this.holidays.find(
            (h) =>
                h.date.getFullYear() === date.getFullYear() &&
                h.date.getMonth() === date.getMonth() &&
                h.date.getDate() === date.getDate()
        );
        return holiday ? holiday.name : null;
    }

    getDaysInMonth(date: Date): number {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    }

    getFirstDayOfMonth(date: Date): number {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    }

    previousMonth(): void {
        this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
    }

    nextMonth(): void {
        this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
    }

    getDayClasses(index: number): { [key: string]: boolean } {
        const date = this.getDateForIndex(index);
        return {
            'flex h-full w-full cursor-pointer items-center justify-center rounded-lg text-sm': true,
            'bg-gray-100': this.isWeekend(date),
            'bg-red-100': this.isHoliday(date),
            'hover:bg-gray-50': !this.isWeekend(date) && !this.isHoliday(date),
        };
    }

    onDayClick(index: number): void {
        this.selectedDate = this.getDateForIndex(index);
    }

    getDateForIndex(index: number): Date {
        return new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), index + 1);
    }

    // Session control methods
    loadSessionConfig(): void {
        this.keycloakService.getSessionConfig().subscribe(
            (config) => {
                if (config) {
                    this.sessionConfig = {
                        ...this.sessionConfig,
                        ...config,
                    };
                }
            },
            (error) => {
                console.error('Error loading session config:', error);
            }
        );
    }

    updateSessionConfig(): void {
        this.keycloakService.updateSessionConfig(this.sessionConfig).subscribe(
            () => {
                Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: 'Session configuration updated successfully!',
                    confirmButtonText: 'OK',
                });
            },
            (error) => {
                console.error('Error updating session config:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error!',
                    text: 'Failed to update session configuration.',
                    confirmButtonText: 'OK',
                });
            }
        );
    }

    formatDuration(seconds: number): string {
        if (seconds < 60) {
            return `${seconds} seconds`;
        } else if (seconds < 3600) {
            return `${Math.floor(seconds / 60)} minutes`;
        } else if (seconds < 86400) {
            return `${Math.floor(seconds / 3600)} hours`;
        } else {
            return `${Math.floor(seconds / 86400)} days`;
        }
    }

    // SFTP Configuration Methods
    loadSftpConfig(): void {
        this.sftpService.getConfig().subscribe({
            next: (config) => {
                this.sftpConfig = config;
                this.loadDirectoryContents(this.sftpConfig.mtIncomingDirectory);
            },
         /*    error: (error) => {
                this.sweetAlert.error('Error', 'Failed to load SFTP configuration');
                console.error('Error loading SFTP config:', error);
            }, */
        });
    }

    saveSftpConfig(): void {
        this.sftpService.saveConfig(this.sftpConfig).subscribe({
            next: () => {
                this.sweetAlert.success('Success', 'SFTP configuration saved successfully');
                this.loadDirectoryContents(this.sftpConfig.mtIncomingDirectory);
            },
            error: (error) => {
                this.sweetAlert.error('Error', 'Failed to save SFTP configuration');
                console.error('Error saving SFTP config:', error);
            },
        });
    }

    testSftpConnection(): void {
        this.sftpService.testConnection(this.sftpConfig).subscribe({
            next: (success) => {
                if (success) {
                    this.sweetAlert.success('Success', 'SFTP connection successful');
                } else {
                    this.sweetAlert.error('Error', 'SFTP connection failed');
                }
            },
            error: (error) => {
                this.sweetAlert.error('Error', 'Failed to test SFTP connection');
                console.error('Error testing SFTP connection:', error);
            },
        });
    }

    loadDirectoryContents(path: string): void {
        this.currentPath = path;
        this.sftpService.listDirectory(path).subscribe({
            next: (files) => {
                this.currentFiles = files;
                this.sortFiles();
            },
            error: (error) => {
                this.sweetAlert.error('Error', 'Failed to load directory contents');
                console.error('Error loading directory contents:', error);
            },
        });
    }

    downloadFile(file: SftpFile): void {
        this.sftpService.downloadFile(file.path).subscribe({
            next: (blob) => {
                saveAs(blob, file.name);
            },
            error: (error) => {
                this.sweetAlert.error('Error', 'Failed to download file');
                console.error('Error downloading file:', error);
            },
        });
    }

    deleteFile(file: SftpFile): void {
        this.sweetAlert.confirm('Delete File', 'Are you sure you want to delete this file?').then((result) => {
            if (result.isConfirmed) {
                this.sftpService.deleteFile(file.path).subscribe({
                    next: () => {
                        this.sweetAlert.success('Success', 'File deleted successfully');
                        this.loadDirectoryContents(this.currentPath);
                    },
                    error: (error) => {
                        this.sweetAlert.error('Error', 'Failed to delete file');
                        console.error('Error deleting file:', error);
                    },
                });
            }
        });
    }

    sortFiles(): void {
        this.currentFiles.sort((a, b) => {
            let comparison = 0;
            switch (this.sortBy) {
                case 'name':
                    comparison = a.name.localeCompare(b.name);
                    break;
                case 'size':
                    comparison = this.parseSize(a.size) - this.parseSize(b.size);
                    break;
                case 'modifiedAt':
                    comparison = new Date(a.modifiedAt).getTime() - new Date(b.modifiedAt).getTime();
                    break;
            }
            return this.sortDirection === 'asc' ? comparison : -comparison;
        });
    }

    private parseSize(size: string): number {
        const units: { [key: string]: number } = {
            B: 1,
            KB: 1024,
            MB: 1024 * 1024,
            GB: 1024 * 1024 * 1024,
            TB: 1024 * 1024 * 1024 * 1024,
        };
        const [value, unit] = size.split(' ');
        return parseFloat(value) * (units[unit] || 1);
    }

    navigateDirectory(path: string): void {
        this.loadDirectoryContents(path);
    }


    saveArchiveSettings(): void {
        this.http.post(`${this.API_BASE_URL}/sftp/archive/settings`, this.archiveSettings).subscribe({
            next: () => {
                this.sweetAlert.success('Success', 'Archive settings saved successfully');
            },
            error: (error) => {
                console.error('Error saving archive settings:', error);
                this.sweetAlert.error('Error', 'Failed to save archive settings');
            },
        });
    }

    saveAllSettings(): void {
        // Save SFTP config
        this.sftpService.saveConfig(this.sftpConfig).subscribe({
            next: () => {
                // Save archive settings
                this.saveArchiveSettings();
                this.sweetAlert.success('Success', 'All settings saved successfully');
            },
            error: (error) => {
                this.sweetAlert.error('Error', 'Failed to save settings');
                console.error('Error saving settings:', error);
            },
        });
    }

 /*    loadEmails(): void {
        this.mxMessageService.getAllEmails().subscribe({
            next: (emails) => {
                this.emails = emails;
            },
            error: (error) => {
                console.error('Error loading emails:', error);
                this.sweetAlert.error('Error', 'Failed to load emails');
            }
        });
    } */

    addEmail(): void {
        console.log('Current newEmail values:', this.newEmail);

        // Validate required fields
        if (!this.newEmail.fullname || !this.newEmail.email || !this.newEmail.company) {
            this.sweetAlert.error('Error', 'Please fill in all fields');
            return;
        }

        // Create a new email object with the current values
        const emailToSave: Email = {
            id: 0,
            fullname: this.newEmail.fullname,
            email: this.newEmail.email,
            company: this.newEmail.company
        };

        console.log('Email to save:', emailToSave);

        this.mxMessageService.saveEmail(emailToSave).subscribe({
            next: (response) => {
                console.log('Server response:', response);
                if (response.fullname === null) {
                    this.sweetAlert.error('Error', 'Failed to save email - server returned null values');
                    return;
                }
                this.sweetAlert.success('Success', 'Email added successfully');
              
                // Reset the form
                this.newEmail = {
                    id: 0,
                    fullname: '',
                    email: '',
                    company: ''
                };
            },
            error: (error) => {
                console.error('Error adding email:', error);
                this.sweetAlert.error('Error', 'Failed to add email');
            }
        });
    }

    deleteEmail(id: number): void {
        Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                this.mxMessageService.deleteEmail(id).subscribe({
                    next: () => {
                        this.sweetAlert.success('Success', 'Email deleted successfully');
                       
                    },
                    error: (error) => {
                        console.error('Error deleting email:', error);
                        this.sweetAlert.error('Error', 'Failed to delete email');
                    }
                });
            }
        });
    }
}
