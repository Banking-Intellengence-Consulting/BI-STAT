import { Injectable } from '@angular/core';
import { Client } from '@stomp/stompjs';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private stompClient: Client;
  private logUpdates = new Subject<string>();

  constructor() {
    this.stompClient = new Client({
      brokerURL: 'ws://localhost:8089/ws',
      reconnectDelay: 5000,
      debug: msg => console.log(msg),
    });

    this.stompClient.onConnect = () => {
      this.stompClient.subscribe('/topic/logs', message => {
        this.logUpdates.next(message.body);
      });
    };

    this.stompClient.activate();
  }

  getLogUpdates() {
    return this.logUpdates.asObservable();
  }
}
