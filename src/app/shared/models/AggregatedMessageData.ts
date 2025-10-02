export interface AggregatedMessageData {
    amount: number
    messageCount: number
    senderCountry: string
    receiverCountry: string
    senderLocation: string
    currency: string
  }

  export interface AggregatedTransferData {
    amount: number;
    count: number;
    currency: string;
    correspondantCountry: string;
    correspondantBic: string;
}

export interface AggregatedForeignExchange {
  amount: number;
  count: number;
  partyA: string;
  partyB: string;
  currency: string;
}

export interface AggregatedFixedLoanDeposit {
  count: number;
  amount: number;
  counterParty: string;
  typeOfOperation: string;
  currency: string;
}

  