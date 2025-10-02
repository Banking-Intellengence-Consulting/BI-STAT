export interface SwiftMessageCountDTO {
  inputCount: number;
  outputCount: number;
  totalCount: number;
}

export interface FilterMessageDTO {
  messageType?: string;
  dateStart?: string;
  dateEnd?: string;
  sender?: string;
  receiver?: string;
  correspondantInstitution?: string;
  reference?: string;
  messageDirection?: string;
  country?: string;
  uetr?: string;
  amount?: number;
  orderingCustomer?: string;
  operation?: string;
  beneficiaire?: string;
  iban?: string;
  currency?: string;
  searchValue?: string;
} 