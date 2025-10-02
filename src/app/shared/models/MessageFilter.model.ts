export class MessageFilter {
  messageType?: string;
  dateStart?: string;
  dateEnd?: string;
  sender?: string;
  receiver?: string;
  correspondantInstitution?: string;
  reference?: string;
  messageDirection?: string;
  dateStart1?: string;
  dateEnd1?: string;
  country?: string;
  uetr?: string;
  amount?: number;
  orderingCustomer?: string;
  operation?: string;
  beneficiaire?: string;
  iban?: string;
  currency?: string;
  searchValue?: string;
  category?: number;

  constructor() {
    this.messageType = undefined;
    this.dateStart = undefined;
    this.dateEnd = undefined;
    this.sender = undefined;
    this.receiver = undefined;
    this.correspondantInstitution = undefined;
    this.reference = undefined;
    this.messageDirection = undefined;
    this.country = undefined;
    this.uetr = undefined;
    this.amount = undefined;
    this.orderingCustomer = undefined;
    this.operation = undefined;
    this.beneficiaire = undefined;
    this.iban = undefined;
    this.currency = undefined;
    this.searchValue = undefined;
  }
}
