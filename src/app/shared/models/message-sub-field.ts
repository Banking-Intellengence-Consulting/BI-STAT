export interface MessageSubField {
  id: number;
  sub_field_char: string;
  sub_field_name: string;
  presence: boolean;
  format: string;
  _repetitive: boolean;
  example?: string;
}
