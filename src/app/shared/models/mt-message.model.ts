export interface MTMessage {
    id: number;
    category: string;
    messageType: string;
    fields: Field[];
}

export interface Field {
    name: string;
    value: string;
    subFields?: SubField[];
}

export interface SubField {
    name: string;
    value: string;
    format: string; // e.g., regex pattern for validation
}