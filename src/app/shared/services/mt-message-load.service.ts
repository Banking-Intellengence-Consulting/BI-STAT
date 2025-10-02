import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MtMessage {
  filename: string;
  message: string;
  date: string;
  message_name: string;
}

export interface MxMessage {
  filename: string;
  content: string;
  converted_at: string | null;
  original_modified_at: string | null;
  original_message: string;
  message_name: string;
}

export interface LocalConvertedMessage {
  id: string;
  out: string;
  xml: string;
  creationTime: string | null;
  conversionTime: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class MtMessageLoadService {

  private apiUrl = 'http://localhost:5000/api/messages';

  constructor(private http: HttpClient) {}

  getMessages(): Observable<MtMessage[]> {
    return this.http.get<MtMessage[]>(this.apiUrl);
  }

  getMessagesFromFolder2(): Observable<MtMessage[]> {
    return this.http.get<MtMessage[]>(`${this.apiUrl}/folder2`);
  }

  getConvertedMessages(): Observable<MxMessage[]> {
    return this.http.get<MxMessage[]>(`${this.apiUrl}/converted-messages`);
  }

  getLocalConvertedMessages(): Observable<LocalConvertedMessage[]> {
    return this.http.get<LocalConvertedMessage[]>(`${this.apiUrl}/local-converted`);
  }
}
