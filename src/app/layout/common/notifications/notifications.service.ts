import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, catchError, of } from 'rxjs';
import Swal from 'sweetalert2';
@Injectable({
    providedIn: 'root',
})
export class NotificationsService {
    private apiUrl = 'http://localhost:8085/api/notifications';
    private notificationSubject = new Subject<any>();
    notification$ = this.notificationSubject.asObservable();

    constructor(private http: HttpClient) {}

  showSuccess(message: string, title: string = 'Success') {
    Swal.fire({
      title: title,
      text: message,
      icon: 'success',
      confirmButtonColor: '#28a745',
      timer: 3000, 
      toast: true,
      position: 'top-end',
      showConfirmButton: false
    });
  }

  showError(message: string, title: string = 'Error') {
    Swal.fire({
      title: title,
      text: message,
      icon: 'error',
      confirmButtonColor: '#dc3545'
    });
  }

  showWarning(message: string, title: string = 'Warning') {
    Swal.fire({
      title: title,
      text: message,
      icon: 'warning',
      confirmButtonColor: '#ffc107'
    });
  }

  showInfo(message: string, title: string = 'Info') {
    Swal.fire({
      title: title,
      text: message,
      icon: 'info',
      confirmButtonColor: '#17a2b8'
    });
  }
  showToast(message: string, icon: 'success' | 'error' | 'warning' | 'info') {
    Swal.fire({
      text: message,
      icon: icon,
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true
    });
  }
  triggerGlobalNotification(message: string, icon: 'success' | 'error' | 'warning' | 'info', position: 'top-end' | 'top-left' | 'bottom-left' = 'top-end') {
    this.notificationSubject.next({ message, icon, position });
  }

    createNotification(notification: any): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        return this.http.post(`${this.apiUrl}/create`, notification, {
            headers,
        });
    }

    getAllNotifications(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/all`).pipe(
            catchError((error) => {
                console.error('Error fetching notifications:', error);
                return of([]); // Return empty array on error
            })
        );
    }

    deleteExpiredNotifications(): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/delete-expired`);
    }

  getNotificationsNumber(): Observable<number> { 
    return this.http.get<number>(`${this.apiUrl}/notifications_number`);
  }
  markAllAsRead(): Observable<any> {
  return this.http.post(`${this.apiUrl}/markAllAsRead`, {}, { responseType: 'text' });
  }
  searchNotifications(message: string): Observable<Notification[]> {
    const params = new HttpParams().set('message', message);
    return this.http.get<Notification[]>(`${this.apiUrl}/search`, { params });
  }

 

  
}
