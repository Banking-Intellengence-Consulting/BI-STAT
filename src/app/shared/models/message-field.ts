import { MessageSubField } from './message-sub-field';

export interface MessageField {
  example: any;
  id: number;
  field_name: string;
  field_description: string;
  presence: boolean;
  format: string;
  subFields: MessageSubField[];
  _repetitive: boolean;
}
