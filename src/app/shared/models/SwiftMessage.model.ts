export interface ISwiftMessage {
  id?: number;
  messageCategoryName?: string;
  uetr?: string;
  messageCategory?: string;
  messageType?: string;
  direction?: string;
  sender?: string;
  receiver?: string;
  isInput?: boolean;
  isOutput?: boolean;
  variant?: string;
  correspondantBicCountry?: string;
  correspondantBicInstution?: string;
  currency?: string;
  amount?: number;
  valueDate?: string;
  boughtCurrency?: string;
  boughtAmount?: number;
  soldCurrency?: string;
  soldAmount?: number;
  rawContent?: string;
  isAck?: boolean;
  swiftMessage?: any;
  xmlSwiftMessage?: string;
}

export class SwiftMtMessage implements ISwiftMessage {
  constructor(
    public id?: number,
    public messageCategoryName?: string,
    public uetr?: string,
    public messageCategory?: string,
    public messageType?: string,
    public direction?: string,
    public sender?: string,
    public receiver?: string,
    public isInput?: boolean,
    public isOutput?: boolean,
    public variant?: string,
    public correspondantBicCountry?: string,
    public currency?: string,
    public amount?: number,
    public valueDate?: string,
    public rawContent?: string,
    public isAck?: boolean,
    public swiftMessage?: any,
    public xmlSwiftMessage?: any,
    public boughtCurrency?: string,
    public boughtAmount?: number,
    public soldCurrency?: string,
    public soldAmount?: number
  ) {}
}
