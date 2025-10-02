import { Injectable }       from '@angular/core';
import { Endpoints } from './endpoints.enum';

import { map, Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';




import { environment } from 'environments/environment';
import { AggregatedMessageData } from '../models/AggregatedMessageData';
import { MessageCount } from '../models/ReportingMessageCount';
import { SwiftMessageCountDTO, FilterMessageDTO } from '../models/SwiftMessageCount.model';


@Injectable({
  providedIn: 'root'
})
export class ReportingService
{

  private messageCountUrl = environment.reportingBaseUrl+Endpoints.MESSAGE_COUNT;
  private amountsPerCountryUrl = environment.reportingBaseUrl+Endpoints.AMOUNTS_PER_COUNTRY;
  private amountsPerCurrencyUrl = environment.reportingBaseUrl+Endpoints.AMOUNTS_PER_CURRENCY;
  private aggregatedMessageUrl = environment.reportingBaseUrl+Endpoints.AGGREGATED_MESSAGE;
  private countMessageByCountry = environment.reportingBaseUrl+Endpoints.COUNT_MESSAGE_BY_COUNTRY;
  private messagemtparid= environment.reportingBaseUrl+Endpoints.SWITFT_MT_ENDPOINT;
  private transferCount = environment.reportingBaseUrl+Endpoints.TRANSFER_COUNT;
  private transferCorrespondantCount = environment.reportingBaseUrl+Endpoints.TRANSFER_CORRESPONDANT_COUNT;
  private transferCorrespondantCountryCount = environment.reportingBaseUrl+Endpoints.TRANSFER_CORRESPONDANT_COUNTRY_COUNT;
  private transferByCurrencyByCountry = environment.reportingBaseUrl+Endpoints.TRANSFER_BY_CURRENCY;
  private transferAmountByCurrencyByCountry = environment.reportingBaseUrl+Endpoints.TRANSFER_CORRESPONDANT_COUNTRY_AMOUNT_SUM;
  private transferAmountByCurrencyByCountryByBic = environment.reportingBaseUrl+Endpoints.AGGREGATED_TRANSFET_COUNT_SUM_BY_CORRESPONDANT_CURRENCY_COUNTRY;
  private countForeignExchangeTransactionUrl = environment.reportingBaseUrl+Endpoints.FOREIGN_EXCHANGE_TRANSACTION_COUNT
  private inputForeignExchangeSoldTransactionByCurrency = environment.reportingBaseUrl+Endpoints.FOREIGN_EXCHANGE_SOLD_TRANSACTION_GROUPED_BY_CURRENCY
  private inputForeignExchangeBoughtTransactionByCurrency = environment.reportingBaseUrl+Endpoints.FOREIGN_EXCHANGE_BOUGHT_TRANSACTION_GROUPED_BY_CURRENCY
  private foreignExchangeSoldTransactionAggregated = environment.reportingBaseUrl+Endpoints.FOREIGN_EXCHANGE_SOLD_TRANSACTION_AGGREGATED_DATA
  private foreignExchangeBoughtTransactionAggregated = environment.reportingBaseUrl+Endpoints.FOREIGN_EXCHANGE_BOUGHT_TRANSACTION_AGGREGATED_DATA
  private fixedLoanDepositCount = environment.reportingBaseUrl+Endpoints.FIXED_LOAN_DEPOSIT_COUNT
  private fixedLoanDepositCountByOpType = environment.reportingBaseUrl+Endpoints.FIXED_LOAN_DEPOSIT_COUNT_BY_OPTYPE
  private fixedLoanDepositByInterestRate = environment.reportingBaseUrl+Endpoints.FIXED_LOAN_DEPOSIT_BY_INTEREST_RATE
  private fixedLoanDepositCountByCounterParty = environment.reportingBaseUrl+Endpoints.FIXED_LOAN_DEPOSIT_COUNT_BY_COUNTERPARTY
  private fixedLoanDepositAggregatedData = environment.reportingBaseUrl+Endpoints.FIXED_LOAN_DEPOSIT_AGGREGATED_DATA
  private getLetterOfCreditCountUrl = environment.reportingBaseUrl+Endpoints.LETTER_OF_CREDIT_COUNT
  private getLetterOfCreditApplicantCountUrl = environment.reportingBaseUrl+Endpoints.LETTER_OF_CREDIT_APPLICANT_COUNT
  private getLetterOfCreditBenificiaryCountUrl = environment.reportingBaseUrl+Endpoints.LETTER_OF_CREDIT_BENEFICIARY_COUNT
  private getLetterOfCreditCountByfield44AUrl = environment.reportingBaseUrl+Endpoints.LETTER_OF_CREDIT_FIELD44A
  private getLetterOfCreditCountByfield44FUrl = environment.reportingBaseUrl+Endpoints.LETTER_OF_CREDIT_FIELD44E
  private getLetterOfCreditCountByfield44EUrl = environment.reportingBaseUrl+Endpoints.LETTER_OF_CREDIT_FIELD44F
  private getLetterOfCreditAggregatedDataUrl = environment.reportingBaseUrl+Endpoints.LETTER_OF_CREDIT_AGGREGATED_DATA
  private financialMessageCountUrl = environment.reportingBaseUrl+Endpoints.FINANCIAL_COUNT;
  private internationalFinancialMessageCountUrl = environment.reportingBaseUrl+Endpoints.INTERNATIONAL_FINANCIAL_COUNT;
  private domesticFinancialMessageCountUrl = environment.reportingBaseUrl+Endpoints.DOMESTIC_FINANCIAL_COUNT;
  private averageMonthlyGrowthUrl = environment.reportingBaseUrl+Endpoints.GROWTH_AVERAGE_MONTHLY;
  private topClientsWithDetailsUrl = environment.reportingBaseUrl+Endpoints.TOP_CLIENTS_WITH_DETAILS;
  private topCounterpartiesByAmountUrl = environment.reportingBaseUrl+Endpoints.TOP_COUNTERPARTIES_BY_AMOUNT;
  private topCurrenciesUrl = environment.reportingBaseUrl+Endpoints.TOP_CURRENCIES;
  private fxTopCountUrl = environment.reportingBaseUrl + Endpoints.FOREIGN_EXCHANGE_TOP;
  private correspondentBalancesUrl = environment.reportingBaseUrl + Endpoints.CORRESPONDENT_BALANCES;
  private apiUrl = environment.reportingBaseUrl + '/api/swift/reporting';

  constructor(private http: HttpClient) {
  }

  private buildParams(filter: Partial<FilterMessageDTO>): HttpParams {
    let params = new HttpParams();
    
    Object.entries(filter).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value.toString());
      }
    });
    
    return params;
  }


  getMessageCount(filter: Partial<FilterMessageDTO> = {}): Observable<SwiftMessageCountDTO> {
    const params = this.buildParams(filter);
    return this.http.get<SwiftMessageCountDTO>(`${this.apiUrl}/count`, { params });
  }

  getAmountsPerCurrency(filter: Partial<FilterMessageDTO> = {}): Observable<any> {
    const params = this.buildParams(filter);
    return this.http.get<any>(`${this.apiUrl}/sum-by-currency`, { params });
  }

  getAmountsPerCountry(filter: Partial<FilterMessageDTO> = {}): Observable<any> {
    const params = this.buildParams(filter);
    return this.http.get<any>(`${this.apiUrl}/sum-by-country`, { params });
  }

  getCountPerCountry(filter: Partial<FilterMessageDTO> = {}): Observable<any> {
    const params = this.buildParams(filter);
    return this.http.get<any>(`${this.apiUrl}/count-by-country`, { params });
  }

  private transformToMessageCount(data: any): MessageCount {
    return {
      inputMessageCount: data.inputCount,
      outputMessageCount: data.outputCount,
    };
  }

  getAggregatedMessage(filter: Partial<FilterMessageDTO> = {}): Observable<any> {
    const params = this.buildParams(filter);
    return this.http.get<any>(`${this.apiUrl}/aggregated-messages`, { params });
  }

  getTransferCount(startDate: string, endDate: string): Observable<MessageCount> {
    let params = new HttpParams()  
      .set('startDate', startDate)  
      .set('endDate', endDate);
    return this.http.get<MessageCount>(this.transferCount, {params}).pipe(
      map(response =>  this.transformToMessageCount(response))
    );
  }

  getTransferCorrespondantCount(startDate: string, endDate: string): Observable<MessageCount> {
    let params = new HttpParams()  
      .set('startDate', startDate)  
      .set('endDate', endDate);
    return this.http.get<MessageCount>(this.transferCorrespondantCount, {params}).pipe(
      map(response =>  this.transformToMessageCount(response))
    );
  }

  getTransferCorrespondantCountryCount(startDate: string, endDate: string): Observable<MessageCount> {
    let params = new HttpParams()  
      .set('startDate', startDate)  
      .set('endDate', endDate);
    return this.http.get<MessageCount>(this.transferCorrespondantCountryCount, {params}).pipe(
      map(response =>  this.transformToMessageCount(response))
    );
  }

  getInputTransferByCurrencyCount(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
    .set('startDate', startDate)
    .set('endDate', endDate)
    .set('isInput', true)
    .set('isOutput', false);
    return this.http.get<any>(this.transferByCurrencyByCountry, {params});
  }

  getOutputTransferByCurrencyCount(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', false)
      .set('isOutput', true);
    return this.http.get<any>(this.transferByCurrencyByCountry, {params});
  }

  getInputTransferAmountByCurrencyByCountry(): Observable<any> {
   
  
      
    return this.http.get<any>(this.transferAmountByCurrencyByCountry);
  }

  getOutputTransferAmountByCurrencyByCountry(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', false)
      .set('isOutput', true);
    return this.http.get<any>(this.transferAmountByCurrencyByCountry, {params});
  }

  getInputTransferAmountByCurrencyByCountryByBic(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', true)
      .set('isOutput', false);
    return this.http.get<any>(this.transferAmountByCurrencyByCountryByBic, {params});
  }

  getOutputTransferAmountByCurrencyByCountryByBic(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', false)
      .set('isOutput', true);
    return this.http.get<any>(this.transferAmountByCurrencyByCountryByBic, {params});
  }

  getInputForeignExchangeTransactionCount(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', true)
      .set('isOutput', false);
    return this.http.get<any>(this.countForeignExchangeTransactionUrl, {params});
  }

  getInputForeignExchangeSoldTransactionByCurrency(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', true)
      .set('isOutput', false);
    return this.http.get<any>(this.inputForeignExchangeSoldTransactionByCurrency, {params});
  }

  getInputForeignExchangeBoughtTransactionByCurrency(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', true)
      .set('isOutput', false);
    return this.http.get<any>(this.inputForeignExchangeBoughtTransactionByCurrency, {params});
  }
  

  getInputForeignExchangeBoughtAggregatedData(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', true)
      .set('isOutput', false);
    return this.http.get<any>(this.foreignExchangeBoughtTransactionAggregated, {params});
  }

  getInputForeignExchangeSoldAggregatedData(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', true)
      .set('isOutput', false);
    return this.http.get<any>(this.foreignExchangeSoldTransactionAggregated, {params});
  }
  
  //Foreign Exchange Output
  //
  //
  getOutputForeignExchangeTransactionCount(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', false)
      .set('isOutput', true);
    return this.http.get<any>(this.countForeignExchangeTransactionUrl, {params});
  }

  getOutputForeignExchangeSoldTransactionByCurrency(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', false)
      .set('isOutput', true);
    return this.http.get<any>(this.inputForeignExchangeSoldTransactionByCurrency, {params});
  }

  getOutputForeignExchangeBoughtTransactionByCurrency(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', false)
      .set('isOutput', true);
    return this.http.get<any>(this.inputForeignExchangeBoughtTransactionByCurrency, {params});
  }
  

  getOutputForeignExchangeBoughtAggregatedData(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', false)
      .set('isOutput', true);
    return this.http.get<any>(this.foreignExchangeBoughtTransactionAggregated, {params});
  }

  getOutputForeignExchangeSoldAggregatedData(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', false)
      .set('isOutput', true);
    return this.http.get<any>(this.foreignExchangeSoldTransactionAggregated, {params});
  }

  /*******************
   * Fixed Loan and deposit
   */

  getFixedLoanCount(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.fixedLoanDepositCount, {params});
  }

  getFixedLoanCountByTypeOfOperation(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.fixedLoanDepositCountByOpType, {params});
  }

  getFixedLoanInterestRate(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.fixedLoanDepositByInterestRate, {params});
  }

  getFixedLoanByCounterParty(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.fixedLoanDepositCountByCounterParty, {params});
  }

  getFixedLoanAggregatedData(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.fixedLoanDepositAggregatedData, {params});
  }

  /*******************
   * Letter of credit
   */

  getLetterOfCreditCount(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.getLetterOfCreditCountUrl, {params});
  }

  getLetterOfCreditApplicantCount(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.getLetterOfCreditApplicantCountUrl, {params});
  }

  getLetterOfCreditBenificiaryCount(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.getLetterOfCreditBenificiaryCountUrl, {params});
  }

  getLetterOfCreditCountByfield44A(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.getLetterOfCreditCountByfield44AUrl, {params});
  }

  getLetterOfCreditCountByfield44E(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.getLetterOfCreditCountByfield44EUrl, {params});
  }

  getLetterOfCreditCountByfield44F(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.getLetterOfCreditCountByfield44FUrl, {params});
  }

  getLetterOfCreditAggregatedData(startDate: string, endDate: string, isInput: boolean, isOutput: boolean): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('isInput', isInput)
      .set('isOutput', isOutput);
    return this.http.get<any>(this.getLetterOfCreditAggregatedDataUrl, {params});
  }

  getTotalFinancialMessageCount(filter: Partial<FilterMessageDTO> = {}): Observable<number> {
    const params = this.buildParams(filter);
    return this.http.get<number>(`${this.apiUrl}/count/financial`, { params });
  }
  
  getInternationalFinancialMessageCount(filter: Partial<FilterMessageDTO> = {}): Observable<number> {
    const params = this.buildParams(filter);
    return this.http.get<number>(`${this.apiUrl}/count/international-financial-messages`, { params });
  }
  
  getDomesticFinancialMessageCount(filter: Partial<FilterMessageDTO> = {}): Observable<number> {
    const params = this.buildParams(filter);
    return this.http.get<number>(`${this.apiUrl}/count/domestic-financial-messages`, { params });
  }
  
  getAverageMonthlyGrowthRate(filter?: Partial<FilterMessageDTO>): Observable<any[]> {
    let params = new HttpParams();
    if (filter) {
      if (filter.dateStart) params = params.set('startDate', filter.dateStart);
      if (filter.dateEnd) params = params.set('endDate', filter.dateEnd);
      if (filter.messageType) params = params.set('messageType', filter.messageType);
      if (filter.messageDirection) params = params.set('messageDirection', filter.messageDirection);
    }
    return this.http.get<any[]>(this.averageMonthlyGrowthUrl, { params });
  }
  
  getTopClientsWithDetails(filter: Partial<FilterMessageDTO> = {}): Observable<any[]> {
    const params = this.buildParams(filter);
    return this.http.get<any[]>(this.topClientsWithDetailsUrl, { params });
  }
  
  getTopCounterpartiesByAmount(filter: Partial<FilterMessageDTO> = {}): Observable<any[]> {
    const params = this.buildParams(filter);
    return this.http.get<any[]>(this.topCounterpartiesByAmountUrl, { params });
  }
  
  getTopCurrencies(filter: Partial<FilterMessageDTO> = {}): Observable<any[]> {
    const params = this.buildParams(filter);
    return this.http.get<any[]>(this.topCurrenciesUrl, { params });
  }
  
  getForeignExchangeTop(filter: Partial<FilterMessageDTO> = {}): Observable<any[]> {
    const params = this.buildParams(filter);
    return this.http.get<any[]>(this.fxTopCountUrl, { params });
  }
  
  getCorrespondentBalances(): Observable<any[]> {
    return this.http.get<any[]>(this.correspondentBalancesUrl);
  }

  getMessagesByCountry(startDate: string, endDate: string): Observable<{ [key: string]: number }> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);

    return this.http.get<{ [key: string]: number }>(`${this.apiUrl}/messages/by-country`, { params });
  }

}