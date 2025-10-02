import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface SftpConfig {
    host: string;
    port: number;
    username: string;
    password: string;
    // MT Directories
    mtIncomingDirectory: string; // MT Incoming
    mtOutgoingDirectory: string; // MT Outgoing
    mtConvertedIncomingDirectory: string; // MT Converted Incoming
    mtConvertedOutgoingDirectory: string; // MT Converted Outgoing
    // MX Directories
    mxIncomingDirectory: string; // MX Incoming
    mxOutgoingDirectory: string; // MX Outgoing
    mxConvertedIncomingDirectory: string; // MX Converted Incoming
    mxConvertedOutgoingDirectory: string; // MX Converted Outgoing
    // Settings
    autoConvert: boolean;
    storeRje: boolean;
}

export interface SftpFile {
    id: string;
    name: string;
    type: 'file' | 'folder';
    size: string;
    modifiedAt: string;
    path: string;
}

export interface Message {
    id: string;
    name: string;
    type: string;
    content: string;
    metadata: any;
    converted: boolean;
    originalDate: string;
}

@Injectable({
    providedIn: 'root',
})
export class SftpService {
    private apiUrl = 'http://localhost:5000/api/sftp';
    private fileChanges = new BehaviorSubject<SftpFile[]>([]);

    constructor(private http: HttpClient) {}

    // SFTP Configuration
    getConfig(): Observable<SftpConfig> {
        return this.http.get<SftpConfig>(`${this.apiUrl}/config`);
    }

    saveConfig(config: SftpConfig): Observable<SftpConfig> {
        return this.http.post<SftpConfig>(`${this.apiUrl}/config`, config);
    }

    testConnection(config: SftpConfig): Observable<any> {
        return this.http.post(`${this.apiUrl}/test-connection`, config);
    }

    // File Operations
    listDirectory(path: string): Observable<SftpFile[]> {
        return this.http.get<SftpFile[]>(`${this.apiUrl}/list`, {
            params: { path },
        });
    }

    downloadFile(path: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/download`, {
            params: { path },
            responseType: 'blob',
        });
    }

    deleteFile(path: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/delete`, {
            params: { path },
        });
    }

    // Message Operations
    getMessages(): Observable<Message[]> {
        return this.http.get<Message[]>(`${this.apiUrl}/messages`);
    }

    getFilteredMessages(): Observable<Message[]> {
        return this.http.get<Message[]>(`${this.apiUrl}/messages/filtered`);
    }

    getConvertedMessages(): Observable<Message[]> {
        return this.http.get<Message[]>(`${this.apiUrl}/messages/converted-messages`);
    }

    getLocalConvertedMessages(): Observable<Message[]> {
        return this.http.get<Message[]>(`${this.apiUrl}/messages/local-converted`);
    }

    convertMessage(messageId: string): Observable<Message> {
        return this.http.post<Message>(`${this.apiUrl}/messages/convertToMt`, { messageId });
    }

    // Directory Monitoring
    getFileChanges(): Observable<SftpFile[]> {
        return this.fileChanges.asObservable();
    }

    startMonitoring(path: string): Observable<SftpFile[]> {
        return this.http.get<SftpFile[]>(`${this.apiUrl}/monitor`, { params: { path } });
    }

    stopMonitoring(): Observable<any> {
        return this.http.post(`${this.apiUrl}/stop-monitoring`, {});
    }

    // MX Message Operations
    getMxMetadata(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/mx_metadata`);
    }

    convertXmlToMt(): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/messages/convertToMt`, {});
    }
}
