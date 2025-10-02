import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Log } from '../models/log';

@Injectable({
    providedIn: 'root',
})
export class LogService {
    private readonly logEndpoint = 'http://localhost:8089/api/logs';
    private readonly usersEndpoint = 'http://localhost:8082/admin/realms/Swift/users';
    constructor(private readonly http: HttpClient) {}

    logAction(
        userId: string,
        username: string,
        sessionId: string,
        ipAddress: number,
        start: number,
        lastAccess: number,
        timeActive: string,
        action: string,
        details: string,
        categoryName: string
    ): void {
        this.http
            .post(this.logEndpoint, {
                userId,
                username,
                sessionId,
                ipAddress,
                start,
                lastAccess,
                timeActive,
                action,
                details,
                categoryName,
            })
            .subscribe();
    }
    logApiCall(url: string, method: string, status: number, message: string, categoryName: string): void {
        this.http
            .post(`${this.logEndpoint}/api-call`, {
                url,
                method,
                status,
                message,
                categoryName,
            })
            .subscribe();
    }

    logError(error: any): void {
        console.error('Logging error:', error);
        this.http.post(this.logEndpoint, { error }).subscribe();
    }
    getLogs(): Observable<Log[]> {
        return this.http.get<Log[]>(this.logEndpoint);
    }
    searchLogsByAction(action: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.logEndpoint}/search`, {
            params: { action },
        });
    }
    searchLogsByCategory(category: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.logEndpoint}/searchByCategory`, {
            params: { category },
        });
    }
    filterLogsByUser(username: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.logEndpoint}/searchByUsername`, {
            params: { username },
        });
    }
    // Add this to your log.service.ts
    getSftpFileCounts() {
        return this.http.get<any>('http://localhost:5000/api/sftp/file-counts');
    }
    filterLogsByUsernameAndCategory(username: string, category: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.logEndpoint}/searchByUsernameAndCategory`, {
            params: { username, category },
        });
    }
    getUsers(): Observable<any[]> {
        return this.http.get<any[]>(this.usersEndpoint);
    }

    getLogsCategories(): Observable<{ id: string; name: string }[]> {
        return this.http.get<{ id: string; name: string }[]>(`${this.logEndpoint}/categories`);
    }
}
