import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AppHdrService {
  constructor(private http: HttpClient) {}

  getAppHdr(): Observable<any> {
    return this.http.get<any>('assets/apphdr_structure.json');
  }
}
