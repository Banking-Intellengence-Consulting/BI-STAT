export interface FieldDefinition {
  name: string;
  type: string;
  description: string;
  sous_description: string | null;
  minOccurs: string;
  maxOccurs: string;
  fields?: FieldDefinition[];
  constraints?: Constraint;
  elements?: FieldElement[];
  splitElements?: string[]; // Array to store split description elements
}

export interface Constraint {
  name: string;
  minLength: string | null;
  maxLength: string | null;
  pattern: string | null;
  finFormat: string | null;
  SepSuffix: string | null;
  MetaType: string | null;
  LogicalType: string | null;
  Tag: string | null;
  minOccurs: string;
  maxOccurs: string;
  elements?: FieldElement[];
}

export interface FieldElement {
  name: string;
  minLength: string | null;
  maxLength: string | null;
  pattern: string | null;
  finFormat: string | null;
  SepSuffix: string | null;
  MetaType: string | null;
  LogicalType: string | null;
  Tag: string | null;
  minOccurs: string;
  maxOccurs: string;
  elements?: string[];
  splitName?: string; // Added to store the split name for this element
}
