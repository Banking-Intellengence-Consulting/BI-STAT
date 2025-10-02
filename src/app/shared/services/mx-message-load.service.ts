import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MxMessage {
  message_name: string;
  original_message: string;
  conversion_result: string;
  creation_time: string | null;
  conversion_time: string | null;
  file_name : string;
  
}

@Injectable({
  providedIn: 'root'
})


export class MxMessageLoadService {

  private apiUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  getReceivedMessages(): Observable<MxMessage[]> {
      return this.http.get<MxMessage[]>(`${this.apiUrl}/mx_metadata`);
  }
}
