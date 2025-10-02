export interface MessageCount {
    totalMessageCount?: number;
    inputMessageCount: number;
    outputMessageCount: number;
}


export interface TransferCount {
    transferCount: number
    correspondantCount: number
    correspondantCountryCount: number
}

export interface ForeignExchangeTransactionCount {
    boughtCount: number
    soldCount: number
    partyACount: number
    partyBCount: number
}

export interface FixedLoanDepositCount {
    fixedLoanCount: number
    minInterestRate: number
    maxInterestRate: number
    avgInterestRate: number
}


export interface LetterOfCreditCount {
    totalCount: number
    letterOfCreditApplicant: number
    beneficiaryCount: number
}

export interface LetterOfCreditAggegatedData {
    amount: number
    count: number
    applicant: string
    beneficiaryCustomer: string
    currency: string
    field44A: string
    field44E: string
    field44F: string
}
export interface FinancialMessages {
    totalMessageCount?: number;
}

export interface FinancialInternationalMessages {
    totalMessageCount?: number;
}
export interface FinancialDomesticMessages {
    totalMessageCount?: number;
}
export interface MonthlyGrowthRate {
    month: string;
    total: number;      
  }
  
  export interface TopClient {
    clientName: string;
    messageCount: number;
    totalAmount: number;
    currency: string;
    messageType: string;
  }
  
  export interface TopCounterparty {
    counterparty: string;
    totalAmount: number;
    currency: string;
    messageType: string;
  }

  
  export interface TopCurrency {
    currency: string;
    totalVolume: number;
  }
  
  export interface CorrespondentBalance {
    bic: string;
    currency: string;
    closingBalance: number;
    openingBalance: number;
    availableBalance: number;
    messageType: string;
  }

  export interface TopForeignexchange {
    currency: string;
    messageType: string;
    currentBought:number;
    currentSold:number;
  }