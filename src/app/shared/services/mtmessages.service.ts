import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MessageCategory } from '@entities/message-category';
import { MessageType } from '@entities/message-type';

@Injectable({
  providedIn: 'root',
})
export class MTMessagesService {
  private readonly baseUrl = 'http://localhost:8090/api'; // Adjust the base URL as needed

  constructor(private readonly http: HttpClient) {}

  getCategories(): Observable<MessageCategory[]> {
    return this.http.get<MessageCategory[]>(`${this.baseUrl}/categories/all`);
  }

  getMessageTypes(categoryId: string): Observable<MessageType[]> {
    const lastChar = categoryId.slice(-1); // Get the last character of categoryId
    return this.http.get<MessageType[]>(
      `${this.baseUrl}/categories/${lastChar}/messages`
    );
  }

  getFieldsByMessageType(
    categoryId: string,
    messageTypeId: string
  ): Observable<any[]> {
    console.log(categoryId, messageTypeId);
    return this.http.get<any[]>(
      `${this.baseUrl}/categories/${categoryId}/messages/${messageTypeId}`
    );
  }

  submitMTMessage(data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/mtmessages/add`, data);
  }
}
