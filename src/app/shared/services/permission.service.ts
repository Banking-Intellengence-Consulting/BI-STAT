import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {

  private apiUrl = 'http://localhost:8084/api';

  constructor(private http: HttpClient) { }

  
  getPermissions(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/permissions`);
  }


  getPermissionsByRole(role: string): Observable<any> {
    const params = new HttpParams().set('role', role);
    return this.http.get<any>(`${this.apiUrl}/permissions/by-role`, { params });
  }

  createRequest(request: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/requests`, request);
  }

  
  approveRequest(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/requests/${id}/approve`, {});
  }

  
  getPendingRequests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/requests/pending`);
  }

  
  getUserRequests(email: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/requests/user/${email}`);
  }

  deleteRequest(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/requests/${id}`);
  }

  getPendingRequestsByUser(userEmail: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/requests/user/${userEmail}/pending`);
  }


}
