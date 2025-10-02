import { Injectable, OnInit } from '@angular/core';
import { KeycloakService } from '../../core/auth/keycloak.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { from, Observable, of, switchMap } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class UserManagementService {
  [x: string]: any;
  private keycloakBaseUrl = 'http://localhost:8082'; 
  private realm = 'Swift';
  constructor(
    private readonly http: HttpClient,
    private readonly keycloakService: KeycloakService
  ) {}
  async getUsers(): Promise<any> {
    try {
      const token = await this.keycloakService.getToken();
      const response = await this.http.get(`${this.keycloakBaseUrl}/admin/realms/${this.realm}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }).toPromise();
      return response as any[];
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }
  async enableUser(user: any): Promise<void> {
    try {
      console.log('Enabling user:', user);
      const token = await this.keycloakService.getToken();
      const headers = new HttpHeaders({
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      });

      const url = `http://localhost:8082/admin/realms/Swift/users/${user.id}`;
      const body = { ...user, enabled: true };

      const response = await this.http.put(url, body, { headers }).toPromise();
      console.log(`User ${user.username} enabled successfully.`);
    } catch (error) {
      console.error('Failed to enable user:', error);
    }
  }

  async addUser(userData: any): Promise<any> {
    try {
      const token = await this.keycloakService.getToken();
      console.log(token);
  
      
      const userProfile = await this.keycloakService.loadUserProfile();
      const signedInUserEmail = userProfile.email; 
      const signedInUserId = userProfile.id; 
  
      
      if (!signedInUserId) {
        throw new Error('Signed-in user ID is undefined');
      }
      const superAdminAttributes = await this.getSuperAdminActivationAttributes(signedInUserId).toPromise();
  
      const headers = new HttpHeaders({
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      });
  
      const url = `http://localhost:8082/admin/realms/Swift/users`;
  
     
      userData.attributes = {
        createdBy: [signedInUserEmail], 
        isActivated: [superAdminAttributes.isActivated], 
        packageType: [superAdminAttributes.packageType], 
        activationDate: [superAdminAttributes.activationDate || new Date().toISOString()], 
        validUntil: [superAdminAttributes.validUntil || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()], 
      };
  
      console.log(userData);
  
     
      const res = await this.http.post(url, userData, { headers }).toPromise();
      return res;
    } catch (error) {
      console.error('Failed to add user:', error);
      throw error;
    }
  }
  
  
  getSuperAdminActivationAttributes(superAdminId: string): Observable<any> {
    const url = `${this.keycloakBaseUrl}/admin/realms/${this.realm}/users/${superAdminId}`;
    
    return from(this.keycloakService.getToken()).pipe(
      switchMap((token) => {
        const headers = new HttpHeaders({
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        });
  
        return this.http.get<any>(url, { headers }).pipe(
          switchMap((userData: any) => {
            const attributes = userData.attributes || {};
            return of({
              isActivated: attributes?.isActivated?.[0] || 'false',
              packageType: attributes?.packageType?.[0] || 'None',
              activationDate: attributes?.activationDate?.[0] || null,
              validUntil: attributes?.validUntil?.[0] || null,
            });
          })
        );
      })
    );
  }
  
  
  async deleteUser(user: any): Promise<void> {
    const url = `http://localhost:8082/admin/realms/Swift/users/${user}`;
    const token = await this.keycloakService.getToken();
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
    try {
      const res = await this.http.delete(url, { headers }).toPromise();
    } catch (error) {
      console.error('Failed to delete user', error);
    }
  }
}
