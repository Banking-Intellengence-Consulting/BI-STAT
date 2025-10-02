import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LogService } from 'app/shared/services/log.service';
import Keycloak, { KeycloakInstance, KeycloakProfile } from 'keycloak-js';
import { catchError, map, Observable, of, switchMap } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class KeycloakService {
    getKeycloakInstance() {
        throw new Error('Method not implemented.');
    }
    private readonly keycloakInstance: KeycloakInstance;
    private initialized: boolean = false;
    loggedInUserEmail: string | null | undefined = null;
    userProfile: KeycloakProfile | null = null;
    userSession: any;
    private readonly keycloakUrl = 'http://localhost:8082';
    private readonly realm = 'Swift';

    constructor(
        private readonly logService: LogService,
        private readonly http: HttpClient
    ) {
        this.keycloakInstance = new Keycloak({
            url: 'http://localhost:8082',
            realm: 'Swift',
            clientId: 'swift_frontend',
        });
    }

    async init(): Promise<void> {
        if (this.initialized) {
            return;
        }
        return this.keycloakInstance
            .init({
                onLoad: 'login-required',
                checkLoginIframe: false,
            })
            .then((authenticated) => {
                if (authenticated) {
                    this.loadUserProfile().then((profile) => {
                        this.userProfile = profile;

                        this.loggedInUserEmail = profile.email;
                        const loginLogSent = sessionStorage.getItem('loginLogSent');
                        if (!loginLogSent) {
                            this.logUserSession('Login', 'User logged in', 'system');
                            sessionStorage.setItem('loginLogSent', 'true');
                        }
                    });

                    this.getUsers();
                    this.initialized = true;
                }
            })
            .catch((error) => {
                console.error('Failed to initialize Keycloak:', error);
                throw error;
            });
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
    private async logUserSession(action: string, details: string, category: string): Promise<void> {
        try {
            this.getActiveSessionsByUserLoggedIn().subscribe(
                (sessions) => {
                    const session = sessions[0]; // Assuming the first session is the current one

                    this.logService.logAction(
                        this.userProfile?.id ?? '',
                        `${this.userProfile?.email}`,
                        session?.id ?? '',
                        session?.ipAddress ?? '',
                        session?.start ?? '',
                        session?.lastAccess ?? '',
                        this.calculateTimeActive(session?.start),
                        action,
                        details,
                        category
                    );
                },
                (error) => console.error('Error fetching sessions:', error)
            );
        } catch (error) {
            console.error('Error logging user session:', error);
        }
    }
    login(): void {
        this.keycloakInstance.login();
    }

    logout(): void {
        this.logUserSession('Logout', 'User logged out', 'system');
        console.log('logout');
        this.keycloakInstance.logout();
        sessionStorage.removeItem('loginLogSent'); // Clear the flag on logout
    }

    isAuthenticated(): boolean {
        return this.keycloakInstance.authenticated ?? false;
    }

    accountManagement(): void {
        this.keycloakInstance.accountManagement();
    }

    async getToken(): Promise<string> {
        if (this.keycloakInstance.token) {
            try {
                await this.keycloakInstance.updateToken(30);
                return this.keycloakInstance.token;
            } catch (error: any) {
                if (error.message.includes('Token is not valid')) {
                    this.logUserSession('Session Expired', 'User session expired', 'system');
                }
                throw error;
            }
        } else {
            throw new Error('No token available');
        }
    }

    async loadUserProfile(): Promise<KeycloakProfile> {
        if (!this.keycloakInstance.authenticated) {
            throw new Error('User is not authenticated');
        }
        return this.keycloakInstance.loadUserProfile();
    }

    hasRealmRole(role: string): boolean {
        if (!this.keycloakInstance.authenticated) {
            return false;
        }
        return this.keycloakInstance.hasRealmRole(role);
    }

    all_users: any[] = [];
    async getUsers(): Promise<void> {
        try {
            const token = await this.getToken();

            const response = await this.http
                .get(`${this.keycloakUrl}/admin/realms/${this.realm}/users`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                })
                .toPromise();

            this.all_users = response as any[];
            const pendingUsers = this.all_users.filter((user) => user.enabled === false);

            if (pendingUsers.length > 0) {
                //this.notificationService.showToast("Users are waiting for approval","warning");
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    }
    getActiveSessions(): Observable<any> {
        const accessToken = this.keycloakInstance.token;
        const clientId = 'b507dad2-6fe1-46fb-a50d-5e466054ad04';
        const url = `${this.keycloakUrl}/admin/realms/${this.realm}/clients/${clientId}/user-sessions`;

        const headers = new HttpHeaders({
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        });

        return this.http.get(url, { headers });
    }
    getClientId(accessToken: string): Observable<any> {
        const url = `${this.keycloakUrl}/admin/realms/${this.realm}/clients`;

        const headers = new HttpHeaders({
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        });

        return this.http.get(url, { headers });
    }

    getActiveSessionsByUserLoggedIn(): Observable<any> {
        const userId = this.userProfile?.id;
        const token = this.keycloakInstance.token;
        const url = `http://localhost:8082/admin/realms/Swift/users/${userId}/sessions`;
        return this.http.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
    }
    getSessionsByUsername(username: string): Observable<any> {
        const token = this.keycloakInstance.token;

        return this.getUserByEmail(username).pipe(
            switchMap((user: any[]) => {
                if (!user || user.length === 0) {
                    throw new Error(`User with username ${username} not found.`);
                }

                const url = `http://localhost:8082/admin/realms/Swift/users/${user[0].id}/sessions`;
                return this.http.get(url, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
            }),
            catchError((error) => {
                console.error('Error fetching sessions:', error);
                return of([]); // Return an empty array or handle the error as needed
            })
        );
    }
    getUserByEmail(email: string): Observable<any> {
        const token = this.keycloakInstance.token;
        const url = `http://localhost:8082/admin/realms/Swift/users?email=${email}`;
        return this.http.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
    }
    logoutUserSessions(userId: string): Observable<void> {
        const url = `http://localhost:8082/admin/realms/Swift/users/${userId}/logout`;
        return this.http.post<void>(url, null, {
            headers: {
                Authorization: `Bearer ${this.keycloakInstance.token}`,
            },
        });
    }
    getPasswordPolicies(): Observable<any> {
        const baseUrl = 'http://localhost:8082/admin/realms/Swift';
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });

        return this.http.get<any>(baseUrl, { headers });
    }
    updatePasswordPolicies(updatedPolicies: string[]): Observable<any> {
        const baseUrl = 'http://localhost:8082/admin/realms/Swift';
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });

        return this.http.put<any>(baseUrl, { passwordPolicy: updatedPolicies.join(' and ') }, { headers });
    }
    addPermissionToUser(userId: string, newPermissions: string[]): Observable<any> {
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });

        // Fetch the current user details to get existing permissions
        return this.http.get<any>(`${this.keycloakUrl}/admin/realms/Swift/users/${userId}`, { headers }).pipe(
            switchMap((user) => {
                // Fetch the existing permissions, if any
                const existingPermissions =
                    user.attributes && user.attributes.permissions ? user.attributes.permissions : [];

                // Merge the existing permissions with the new permissions
                const updatedPermissions = Array.from(new Set([...existingPermissions, ...newPermissions])); // Remove duplicates

                // Update the user's attributes with the new permissions
                const updatedAttributes = {
                    ...user.attributes,
                    permissions: updatedPermissions, // Updated permissions array
                };

                const payload = {
                    ...user, // Preserve other user details
                    attributes: updatedAttributes, // Attach updated attributes
                };

                // Make the PUT request to update the user with the new permissions
                return this.http.put(`${this.keycloakUrl}/admin/realms/Swift/users/${userId}`, payload, { headers });
            })
        );
    }

    removePermissionFromUser(userId: string, permissionToRemove: string): Observable<any> {
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });

        // Fetch the current user details
        return this.http
            .get<any>(`${this.keycloakUrl}/admin/realms/Swift/users/${userId}`, {
                headers,
            })
            .pipe(
                switchMap((user) => {
                    let permissions: string[] = user.attributes?.permissions || [];

                    //  Remove the specified permission
                    permissions = permissions.filter((permission) => permission !== permissionToRemove);

                    //  Create an updatedAttributes object with all existing user attributes
                    const updatedAttributes = {
                        ...user,
                        attributes: {
                            ...user.attributes,
                            permissions: permissions,
                        },
                    };

                    return this.http.put(`${this.keycloakUrl}/admin/realms/Swift/users/${userId}`, updatedAttributes, {
                        headers,
                    });
                })
            );
    }

    getPermissionsOfUser(userId: string): Observable<string[]> {
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });
        return this.http
            .get<any>(`${this.keycloakUrl}/admin/realms/Swift/users/${userId}`, {
                headers,
            })
            .pipe(
                switchMap((user) => {
                    const permissions: string[] = user.attributes?.permissions || [];
                    return of(permissions);
                })
            );
    }
    getUserProfileById(userId: string): Observable<KeycloakProfile> {
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });
        return this.http.get<KeycloakProfile>(`${this.keycloakUrl}/admin/realms/Swift/users/${userId}`, { headers });
    }
    getUserRoles(): string[] {
        if (!this.keycloakInstance.authenticated) {
            return [];
        }
        return this.keycloakInstance.realmAccess?.roles || [];
    }
    async getUsersProfileById(userId: string): Promise<KeycloakProfile> {
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });

        return this.http
            .get<any>(`${this.keycloakUrl}/admin/realms/Swift/users/${userId}`, {
                headers,
            })
            .pipe(
                map((userProfile) => {
                    // Extract the createdBy attribute if exists
                    const createdBy = userProfile?.attributes?.createdBy;

                    return userProfile;
                }),
                catchError((err) => {
                    console.error('Error fetching user profile:', err);
                    return of(null);
                })
            )
            .toPromise();
    }
    getSessionConfig(): Observable<any> {
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });

        // Get realm settings which includes session configuration
        return this.http.get<any>(`${this.keycloakUrl}/admin/realms/${this.realm}`, { headers }).pipe(
            map((realm) => ({
                ssoSessionIdleTimeout: realm.ssoSessionIdleTimeout,
                ssoSessionMaxLifespan: realm.ssoSessionMaxLifespan,
                offlineSessionIdleTimeout: realm.offlineSessionIdleTimeout,
                offlineSessionMaxLifespan: realm.offlineSessionMaxLifespan,
                accessTokenLifespan: realm.accessTokenLifespan,
                accessTokenMaxLifespan: realm.accessTokenMaxLifespan,
            }))
        );
    }

    updateSessionConfig(config: any): Observable<any> {
        const headers = new HttpHeaders({
            Authorization: `Bearer ${this.keycloakInstance.token}`,
            'Content-Type': 'application/json',
        });

        // First get current realm settings
        return this.http.get<any>(`${this.keycloakUrl}/admin/realms/${this.realm}`, { headers }).pipe(
            switchMap((realm) => {
                // Merge current settings with new config
                const updatedRealm = {
                    ...realm,
                    ssoSessionIdleTimeout: config.ssoSessionIdleTimeout,
                    ssoSessionMaxLifespan: config.ssoSessionMaxLifespan,
                    offlineSessionIdleTimeout: config.offlineSessionIdleTimeout,
                    offlineSessionMaxLifespan: config.offlineSessionMaxLifespan,
                    accessTokenLifespan: config.accessTokenLifespan,
                    accessTokenMaxLifespan: config.accessTokenMaxLifespan,
                };

                // Update realm settings
                return this.http.put<any>(`${this.keycloakUrl}/admin/realms/${this.realm}`, updatedRealm, { headers });
            })
        );
    }
}
