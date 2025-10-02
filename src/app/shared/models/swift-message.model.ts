export interface PrintableMessage {
    instance: {
        pde: string;
        priority: string;
    };
    header: {
        category: string;
        type: string;
        sender: string;
        receiver: string;
        uetr: string;
        finOption: string;
        deliveryOption: string;
        mur: string;
    };
    body: FormattedMessageField[];
}
export interface FormattedMessageField {
    fieldTag: string;
    description: string;
    value: any;
}
export type MessageMode = 'prompted' | 'fast' | 'readonly' | 'draft' | 'edit';
export type MessageStatus =
    | 'draft'
    | 'sent'
    | 'received'
    | 'error'
    | 'pending'
    | 'rejected'
    | 'accepted'
    | 'cancelled'
    | 'completed'
    | 'validated'
    | 'ready'
    | 'REJECTED'
    | 'APPROVED'
    | 'PENDING';

export type MessageType = 'MT' | 'MX';

export interface SwiftMessage {
    id: string;
    type: MessageType;
    status: MessageStatus;
    header: {
        category: string;
        messageType: string;
        Mreference: string;
        sender: string;
        receiver: string;
        priority: string;
        uetr: string;
        finOption: string;
        deliveryOption: string;
        userPde: string;
        mur: string;
        slaId: string;
        typeDescription: string;
    };
    body: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    messageType: string;
    lastModified: Date | null;
    bodyForm: Record<string, any>;
    rawFormValues: {
        bodyForm?: {
            [key: string]:
                | string
                | {
                      [subKey: string]:
                          | string
                          | {
                                [elementKey: string]: string;
                            };
                  };
        };
    };
    headerForm: {
        sender: string;
        receiver: string;
        messageType: string;
        uetr: string;
        priority: string;
        category: string;
        Mreference: string;
        finOption: string;
        deliveryOption: string;
        userPde: string;
        mur: string;
        slaId: string;
        typeDescription: string;
    };
    printableMessage: PrintableMessage;
}
