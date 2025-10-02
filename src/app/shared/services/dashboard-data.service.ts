import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, forkJoin, firstValueFrom } from 'rxjs';
import { map, shareReplay, switchMap, tap, catchError } from 'rxjs/operators';
import { ReportingService } from './reporting.service';
import { FilterService, FilterState } from './filter.service';
import { MessageCount, TopClient, TopCounterparty, TopCurrency, TopForeignexchange } from '../models/ReportingMessageCount';
import { FilterMessageDTO } from '../models/SwiftMessageCount.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardDataService {
  private dataCache = new BehaviorSubject<any>({});
  private isLoading = new BehaviorSubject<boolean>(false);
  private errorState = new BehaviorSubject<string | null>(null);

  constructor(
    private reportingService: ReportingService,
    private filterService: FilterService
  ) {
    // Subscribe to filter changes and update data
    this.filterService.getFilterState().pipe(
      tap(() => {
        this.isLoading.next(true);
        this.errorState.next(null);
      }),
      switchMap(filterState => this.fetchDashboardData(filterState).pipe(
        catchError(error => {
          console.error('Error fetching dashboard data:', error);
          this.errorState.next('Failed to fetch dashboard data. Please try again.');
          return [];
        })
      ))
    ).subscribe(data => {
      this.dataCache.next(data);
      this.isLoading.next(false);
    });
  }

  getLoadingState(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  getErrorState(): Observable<string | null> {
    return this.errorState.asObservable();
  }

  getData(): Observable<any> {
    return this.dataCache.asObservable();
  }

  private fetchDashboardData(filterState: FilterState) {
    const filter: Partial<FilterMessageDTO> = {
      dateStart: filterState.dateRange?.start.toISOString(),
      dateEnd: filterState.dateRange?.end.toISOString(),
      messageType: filterState.messageType,
      sender: filterState.sender,
      receiver: filterState.receiver,
      correspondantInstitution: filterState.correspondantInstitution,
      country: filterState.country,
      currency: filterState.currency,
      amount: filterState.amount,
      searchValue: filterState.searchValue,
      reference: filterState.reference,
      messageDirection: filterState.messageDirection,
      uetr: filterState.uetr,
      orderingCustomer: filterState.orderingCustomer,
      operation: filterState.operation,
      beneficiaire: filterState.beneficiaire,
      iban: filterState.iban
    };

    return forkJoin({
      messageCount: this.reportingService.getMessageCount(filter),
      financialCount: this.reportingService.getTotalFinancialMessageCount(filter),
      internationalCount: this.reportingService.getInternationalFinancialMessageCount(filter),
      domesticCount: this.reportingService.getDomesticFinancialMessageCount(filter),
      growthRates: this.reportingService.getAverageMonthlyGrowthRate(),
      topClients: this.reportingService.getTopClientsWithDetails(),
      counterparties: this.reportingService.getTopCounterpartiesByAmount(),
      currencies: this.reportingService.getTopCurrencies(),
      foreignExchange: this.reportingService.getForeignExchangeTop(),
      amountsPerCurrency: this.reportingService.getAmountsPerCurrency(filter),
      amountsPerCountry: this.reportingService.getAmountsPerCountry(filter),
      countPerCountry: this.reportingService.getCountPerCountry(filter)
    }).pipe(
      map(data => this.applyFilters(data, filterState)),
      shareReplay(1),
      catchError(error => {
        console.error('Error in fetchDashboardData:', error);
        throw error;
      })
    );
  }

  private applyFilters(data: any, filterState: FilterState) {
    const { messageType, currency, amount, country, searchTerm } = filterState;

    // Apply filters to each dataset
    if (data.topClients) {
      data.topClients = this.filterData(data.topClients, {
        messageType,
        currency,
        amount,
        searchTerm,
        searchFields: ['clientName', 'messageType', 'currency']
      });
    }

    if (data.counterparties) {
      data.counterparties = this.filterData(data.counterparties, {
        messageType,
        currency,
        amount,
        searchTerm,
        searchFields: ['counterparty', 'messageType', 'currency']
      });
    }

    if (data.currencies) {
      data.currencies = this.filterData(data.currencies, {
        currency,
        amount: amount ? Number(amount) : undefined,
        searchTerm,
        searchFields: ['currency']
      });
    }

    if (data.foreignExchange) {
      data.foreignExchange = this.filterData(data.foreignExchange, {
        messageType,
        currency,
        searchTerm,
        searchFields: ['currency', 'messageType']
      });
    }

    return data;
  }

  private filterData(data: any[], filters: any) {
    return data.filter(item => {
      let matches = true;

      // Apply specific filters
      if (filters.messageType && item.messageType) {
        matches = matches && item.messageType === filters.messageType;
      }

      if (filters.currency && item.currency) {
        matches = matches && item.currency === filters.currency;
      }

      if (filters.amount && (item.totalAmount || item.totalVolume)) {
        const amount = item.totalAmount || item.totalVolume;
        matches = matches && amount >= filters.amount;
      }

      // Apply search term across specified fields
      if (filters.searchTerm && filters.searchFields) {
        const searchTerm = filters.searchTerm.toLowerCase();
        const searchMatches = filters.searchFields.some((field: string) => {
          const value = item[field];
          return value && value.toString().toLowerCase().includes(searchTerm);
        });
        matches = matches && searchMatches;
      }

      return matches;
    });
  }

  async refreshData(): Promise<any> {
    try {
      const currentFilter = this.filterService.getCurrentFilterState();
      const data = await firstValueFrom(this.fetchDashboardData(currentFilter));
      this.dataCache.next(data);
      return data;
    } catch (error) {
      console.error('Error refreshing data:', error);
      this.errorState.next('Failed to refresh dashboard data. Please try again.');
      throw error;
    }
  }
} 