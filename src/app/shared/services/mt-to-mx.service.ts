import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class MtToMxService {
    private apiUrl = 'http://localhost:9089/mtToMxService/convertToIso20022';
    private mxToMtApiUrl = 'http://localhost:5000/api/messages/convertToMt';

    private baseUrl = 'http://localhost:8094/api/translations';

    constructor(private http: HttpClient) {}

    convertToIso20022(finMessage: string): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        const body = { message: finMessage };
        console.log('Sending request to Ballerina API:', body); // Log the request body
        const response = this.http.post(this.apiUrl, body, { headers });
        console.log('Response from Ballerina API:', response); // Log the response
        return response;
    }

    convertToMt(xmlMessage: string): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': 'application/xml' });

        // Send the XML message directly without wrapping it in a JSON object
        console.log('Sending MX to MT conversion request with XML payload');
        return this.http.post(this.mxToMtApiUrl, xmlMessage, {
            headers,
            responseType: 'text', // Expecting a text response since it will be an MT message
        });
    }

    saveTranslation(translation: any): Observable<any> {
        return this.http.post(`${this.baseUrl}`, translation, {
            headers: { 'Content-Type': 'application/json' },
        });
    }

    getAllTranslations(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}`);
    }
}
