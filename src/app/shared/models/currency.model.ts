export class RefCurrency {
  id?: number;
  label?: string;
  code?: string;
}

export interface Currency {
  code: string;
  name: string;
  country: string;
  countryCode: string;
  flag: string;
}
