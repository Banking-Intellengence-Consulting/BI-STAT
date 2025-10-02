import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface BicDetails {
    id: string;
    bic: string;
    institutionName: string;
    country: string;
    city: string;
    address: string;
}

@Injectable({
    providedIn: 'root',
})
export class BicService {
    private baseUrl = 'http://localhost:8094/api/assets/bic';

    constructor(private http: HttpClient) {}
    getBicList(): Observable<BicDetails[]> {
        return this.http.get<BicDetails[]>(`${this.baseUrl}`);
    }

    getBicDetails(bic: string): Observable<BicDetails> {
        return this.http.get<BicDetails>(`${this.baseUrl}/${bic}`);
    }
}
