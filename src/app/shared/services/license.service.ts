import { Injectable } from '@angular/core';

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { catchError, forkJoin, from, Observable, of, switchMap } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class LicenseService {
    private keycloakBaseUrl = 'http://localhost:8082';
    private realm = 'Swift';
    private apiUrl = 'http://localhost:8092/api/activation';
    private moduleUrl = 'http://localhost:8092/api/modules';
    constructor(
        private keycloakService: KeycloakService,
        private http: HttpClient
    ) {}

    loadActivationAttributes(): Observable<any> {
        return from(this.keycloakService.loadUserProfile()).pipe(
            switchMap((userProfile: any) => {
                const userId = userProfile.id;
                const url = `${this.keycloakBaseUrl}/admin/realms/${this.realm}/users/${userId}`;

                return from(this.keycloakService.getToken()).pipe(
                    switchMap((token) => {
                        const headers = new HttpHeaders({
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        });

                        return this.http.get<any>(url, { headers });
                    }),
                    switchMap((userData: any) => {
                        const attributes = userData.attributes || {};
                        return from(
                            Promise.resolve({
                                isActivated: attributes?.isActivated?.[0] === 'true',
                                packageType: attributes?.packageType?.[0] || 'None',
                                activationDate: attributes?.activationDate?.[0] || null,
                                validUntil: attributes?.validUntil?.[0] || null,
                                unlockedFeatures: attributes?.unlockedFeatures || [],
                            })
                        );
                    })
                );
            })
        );
    }

    updateActivationAttributes(packageType: string): Observable<any> {
        const url = `${this.keycloakBaseUrl}/admin/realms/${this.realm}/users`;

        return from(this.keycloakService.getToken()).pipe(
            switchMap((token) => {
                const headers = new HttpHeaders({
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                });

                return this.http.get<any[]>(url, { headers }).pipe(
                    switchMap((users) => {
                        console.log(`Total users found: ${users.length}`);

                        const activationDate = new Date().toISOString().split('T')[0];
                        const validUntil = new Date();
                        validUntil.setFullYear(validUntil.getFullYear() + 1);
                        const validUntilStr = validUntil.toISOString().split('T')[0];

                        const updateRequests = users.map((user) => {
                            const userUpdateUrl = `${this.keycloakBaseUrl}/admin/realms/${this.realm}/users/${user.id}`;

                            const updatedAttributes = {
                                ...(user.attributes || {}),
                                isActivated: ['true'],
                                packageType: [packageType],
                                activationDate: [activationDate],
                                validUntil: [validUntilStr],
                            };

                            // Ensure required fields exist
                            const updatedUser = {
                                id: user.id,
                                firstName: user.firstName || '',
                                lastName: user.lastName || '',
                                email: user.email || '',
                                attributes: updatedAttributes,
                            };

                            return this.http.put(userUpdateUrl, updatedUser, { headers }).pipe(
                                catchError((error) => {
                                    console.error(`Error updating user ${user.id}:`, error);
                                    return of(null);
                                })
                            );
                        });

                        return forkJoin(updateRequests);
                    }),
                    catchError((error) => {
                        console.error('Error fetching users:', error);
                        return of(null);
                    })
                );
            }),
            catchError((error) => {
                console.error('Error getting token:', error);
                return of(null);
            })
        );
    }

    unlockModule(moduleName: string): Observable<any> {
        const url = `${this.keycloakBaseUrl}/admin/realms/${this.realm}/users`;

        return from(this.keycloakService.getToken()).pipe(
            switchMap((token) => {
                const headers = new HttpHeaders({
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                });

                console.log(`Fetching all users to unlock module: ${moduleName}`);

                return this.http.get<any[]>(url, { headers }).pipe(
                    switchMap((users) => {
                        console.log(`Found ${users.length} users, updating attributes...`);

                        const updateRequests = users.map((user) => {
                            const userUpdateUrl = `${this.keycloakBaseUrl}/admin/realms/${this.realm}/users/${user.id}`;

                            const attributes = user.attributes || {};
                            let unlockedFeatures: string[] = attributes.unlockedFeatures || [];

                            if (!Array.isArray(unlockedFeatures)) {
                                unlockedFeatures = [];
                            }

                            if (!unlockedFeatures.includes(moduleName)) {
                                unlockedFeatures.push(moduleName);
                            }

                            const updatedAttributes = {
                                ...attributes,
                                unlockedFeatures: unlockedFeatures,
                            };

                            console.log(`Updating user ${user.id} with unlocked features:`, unlockedFeatures);

                            const updatedUser = {
                                id: user.id,
                                firstName: user.firstName || '',
                                lastName: user.lastName || '',
                                email: user.email || '',
                                attributes: updatedAttributes,
                            };

                            return this.http.put(userUpdateUrl, updatedUser, { headers }).pipe(
                                catchError((error) => {
                                    console.error(`Error updating user ${user.id}:`, error);
                                    return of(null);
                                })
                            );
                        });

                        return forkJoin(updateRequests);
                    }),
                    catchError((error) => {
                        console.error('Error fetching users:', error);
                        return of(null);
                    })
                );
            }),
            catchError((error) => {
                console.error('Error getting token:', error);
                return of(null);
            })
        );
    }

    getAllActivationKeys(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/keys`);
    }

    getModulesKeys(): Observable<any[]> {
        return this.http.get<any[]>(`${this.moduleUrl}/keys`);
    }

    activateKey(key: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/activate/${key}`, {}).pipe(
            catchError((error) => {
                console.error('Error activating key:', error);
                return of({ message: 'Activation failed' });
            })
        );
    }

    activateModuleKey(key: string): Observable<any> {
        return this.http.post(`${this.moduleUrl}/activate/${key}`, {}).pipe(
            catchError((error) => {
                console.error('Error activating key:', error);
                return of({ message: 'Activation failed' });
            })
        );
    }
}
