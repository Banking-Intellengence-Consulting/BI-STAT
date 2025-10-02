import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface MxMessage {
  id: string;
  content: string; 
  header: string;
  name: string;
  creator: string;
  creationTime: string;
  status: string;
  queue: string;
}

export interface DN {
  id: number;
  dn: string;
  institution: string;
  message: string;
}

export interface Email {
  id: number;
  fullname :string;
  email: string;
  company: string;
}

@Injectable({
  providedIn: 'root'
})


export class MxMessageService {

  private readonly baseUrl = 'http://localhost:8094/api/mx_messages';
  private readonly dnUrl = 'http://localhost:8094/api/message-creation/dn';
  private readonly assetsUrl = 'http://localhost:8094/api/assets';
  constructor(private http: HttpClient) {}

  
  createMxMessage(mxMessage: MxMessage): Observable<MxMessage> {
    return this.http.post<MxMessage>(this.baseUrl, mxMessage);
  }

  
  getAllMxMessages(): Observable<MxMessage[]> {
    return this.http.get<MxMessage[]>(this.baseUrl);
  }

  updateMxMessage(id: string, header: string, content: string): Observable<MxMessage> {
    return this.http.put<MxMessage>(`${this.baseUrl}/messages/${id}`, {
      header,
      content
    });
  }
  updateQueue(id: string, queue: string): Observable<MxMessage> {
    return this.http.put<MxMessage>(`${this.baseUrl}/${id}/queue`, {
      queue
    });
  }

  validateMessage(id: string): Observable<MxMessage> {
    return this.http.put<MxMessage>(`${this.baseUrl}/${id}/validate`, {});
  }

  getAllDNs(page: number, pageSize: number): Observable<DN[]> {
    const url = `${this.dnUrl}?page=${page}&pageSize=${pageSize}`;
    return this.http.get<DN[]>(url);
  }

  getAllEmails(): Observable<Email[]> {
    return this.http.get<Email[]>(`${this.assetsUrl}/emails`);
  }

  saveEmail(email: Email): Observable<Email> {
    console.log('Sending email to server:', email);
    return this.http.post<Email>(`${this.assetsUrl}/emails/save`, {
      fullname: email.fullname,
      email: email.email,
      company: email.company
    });
  }

  deleteEmail(id: number): Observable<void> {
    return this.http.delete<void>(`${this.assetsUrl}/emails/delete?id=${id}`);
  }
  
}
