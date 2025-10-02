export interface MessagesItem {
  id: number;
  messageType: string;
  messageDirection: string;
  uetr?: string;
  sender?: string;
  receiver?: string;
  amount?: number;
  date?: string;
  currency?: string;
  year: number;
  nbTotal?: number;
  colorcode: string;
}
