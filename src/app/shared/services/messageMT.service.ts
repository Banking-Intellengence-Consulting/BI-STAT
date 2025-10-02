import { Injectable } from '@angular/core';
import { Endpoints } from './endpoints.enum';
import { map, Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from 'environments/environment';
import { ISwiftMessage } from '../models/SwiftMessage.model';
import { MessageFilter } from '../models/MessageFilter.model';
import { createRequestOption } from '../models/request-util';
import { Page } from '../models/Page.model';


@Injectable({
  providedIn: 'root',
})
export class MessageMtService {
  private readonly mtUrl =
    environment.messageService + Endpoints.SWITFT_MT_ENDPOINT;
  private readonly parseMessageUrl =
    environment.messageService + Endpoints.PARSE_MT_ENDPOINT;

  constructor(private readonly http: HttpClient) {}

  saveMTMessagefromFile(file: File): Observable<ISwiftMessage> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ISwiftMessage>(this.mtUrl + '/save', formData);
    // .pipe(map((response) => this.transformMinifiedMTMessage(response)));
  }

  saveMTMessage(message: string): Observable<ISwiftMessage> {
    const headers = new HttpHeaders({
      'Content-Type': 'text/plain',
    });
    console.log('message', message);
    return this.http.post<any>(this.mtUrl + '/saveText', message);
  }

  saveMessageSFTP(file: File): Observable<ISwiftMessage> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>('http://localhost:8099/sftp/upload', formData);
  }
  findAll(req?: any, filter?: MessageFilter): Observable<Page<ISwiftMessage>> {
    let params = createRequestOption(req);
    
    // Add filter parameters to query params if filter is provided
    if (filter) {
      Object.keys(filter).forEach(key => {
        const value = filter[key as keyof MessageFilter];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }
    
    return this.http
      .get<Page<ISwiftMessage>>(this.mtUrl, { params })
      .pipe(map(response => response));
  }

  findOne(id: any): Observable<ISwiftMessage> {
    return this.http.get<ISwiftMessage>(this.mtUrl + '/message/' + id);
    // .pipe(map((response) => this.transformToRootMTMessage(response)));
  }

  generatePdf(
    fields: string[],
    filterMessage?: MessageFilter
  ): Observable<Blob> {
    const headers = new HttpHeaders({
      Accept: 'application/pdf',
    });
    const requestBody = filterMessage ?? new MessageFilter();
    return this.http.post<Blob>(this.mtUrl + '/export/pdf', requestBody, {
      headers: headers,
      responseType: 'blob' as 'json', // Set responseType to 'blob' to handle PDF
      params: { fields: fields.join(',') }, // Send fields as query parameters
    });
  }

  generatePdfById(id: number): Observable<Blob> {
    const headers = new HttpHeaders({
      Accept: 'application/pdf',
    });

    return this.http.get<Blob>(this.mtUrl + '/export/pdf/' + id, {
      headers: headers,
      responseType: 'blob' as 'json', // Set responseType to 'blob' to handle PDF
    });
  }
}
