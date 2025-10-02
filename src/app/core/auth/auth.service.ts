import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { UserService } from 'app/core/user/user.service';
import { catchError, Observable, of, switchMap, throwError } from 'rxjs';
import { KeycloakService } from './keycloak.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private _authenticated: boolean = false;
    private _httpClient = inject(HttpClient);
    private _userService = inject(UserService);

    constructor(private keycloak: KeycloakService) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Get the access token
     */
    async getAccessToken(): Promise<string> {
        try {
            return await this.keycloak.getToken();
        } catch (error) {
            console.error('Error getting access token:', error);
            return '';
        }
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Check the authentication status
     */
    check(): Observable<boolean> {
        // Check if the user is logged in
        if (this._authenticated) {
            return of(true);
        }

        // Check if Keycloak is authenticated
        if (this.keycloak.isAuthenticated()) {
            this._authenticated = true;
            return of(true);
        }

        return of(false);
    }

    /**
     * Sign in
     */
    async signIn(): Promise<void> {
        if (this._authenticated) {
            return;
        }

        try {
            await this.keycloak.login();
            this._authenticated = true;
            await this.loadUserProfile();
        } catch (error) {
            console.error('Sign in error:', error);
            throw error;
        }
    }

    /**
     * Sign out
     */
    signOut(): void {
        // Set the authenticated flag to false
        this._authenticated = false;

        // Sign out from Keycloak
        this.keycloak.logout();
    }

    /**
     * Load user profile
     */
    async loadUserProfile(): Promise<void> {
        try {
            const profile = await this.keycloak.loadUserProfile();
            console.log('Loaded user profile:', profile);
            // this._userService.user = {
            //     ...profile,
            //     name: profile.username // Map Keycloak username to name
            // };
        } catch (error) {
            console.error('Error loading user profile:', error);
            throw error;
        }
    }

    /**
     * Check if user has a specific role
     */
    hasRole(role: string): boolean {
        return this.keycloak.hasRealmRole(role);
    }

    /**
     * Get user permissions
     */
    getPermissions(userId: string): Observable<string[]> {
        return this.keycloak.getPermissionsOfUser(userId);
    }

    /**
     * Forgot password
     */
    forgotPassword(email: string): Observable<any> {
        return this._httpClient.post('api/auth/forgot-password', email);
    }

    /**
     * Reset password
     */
    resetPassword(password: string): Observable<any> {
        return this._httpClient.post('api/auth/reset-password', password);
    }

    /**
     * Unlock session
     */
    unlockSession(credentials: { email: string; password: string }): Observable<any> {
        return this._httpClient.post('api/auth/unlock-session', credentials);
    }
}
