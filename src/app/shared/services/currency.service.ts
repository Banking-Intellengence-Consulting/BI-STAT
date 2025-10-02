import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Currency } from 'app/shared/models/currency.model';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CurrencyService {
  private readonly currencyJsonPath = 'assets/Common-Currency.json';

  constructor(private readonly http: HttpClient) {}

  getCurrencies(): Observable<Currency[]> {
    return this.http.get<Currency[]>(this.currencyJsonPath);
  }

  getCurrencyOptions(): Observable<string[]> {
    return this.getCurrencies().pipe(
      map(currencies => currencies.map(curr => curr.code))
    );
  }

  findAll(): Observable<Currency[]> {
    return this.getCurrencies();
  }

  getCurrencyByCode(code: string): Observable<Currency | undefined> {
    return this.getCurrencies().pipe(
      map(currencies => currencies.find(curr => curr.code === code))
    );
  }
}
