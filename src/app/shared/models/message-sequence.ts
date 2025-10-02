import { MessageField } from './message-field';

export interface MessageSequence {
  id: number;
  sequence_name: string;
  _repetitive: boolean;
  presence: boolean;
  fields: MessageField[];
}
