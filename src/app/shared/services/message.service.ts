import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import type { MessageStatus, SwiftMessage } from '../models/swift-message.model';

// Define a validation error interface
export interface FormValidationError {
    fieldName: string;
    errors: { [key: string]: any };
    fieldDescription?: string;
}

@Injectable({
    providedIn: 'root',
})
export class MessageService {
    private readonly messageSubject = new BehaviorSubject<SwiftMessage>({
        id: crypto.randomUUID(),
        type: 'MT',
        status: 'PENDING',
        header: {
            category: '',
            messageType: '',
            Mreference: '',
            sender: '',
            receiver: '',
            priority: 'Normal',
            uetr: '',
            finOption: 'standard',
            deliveryOption: 'none',
            userPde: '',
            mur: '',
            slaId: '',
            typeDescription: '',
        },
        body: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        messageType: '',
        lastModified: null,
        bodyForm: {},
        rawFormValues: {
            bodyForm: {},
        },
        headerForm: {
            sender: '',
            receiver: '',
            messageType: '',
            uetr: '',
            priority: 'Normal',
            category: '',
            Mreference: '',
            finOption: 'standard',
            deliveryOption: 'none',
            userPde: '',
            mur: '',
            slaId: '',
            typeDescription: '',
        },
        printableMessage: {
            instance: {
                pde: '',
                priority: 'Normal',
            },
            header: {
                category: '',
                type: '',
                sender: '',
                receiver: '',
                uetr: '',
                finOption: 'standard',
                deliveryOption: 'none',
                mur: '',
            },
            body: [],
        },
    });

    // Add a new BehaviorSubject for form validation errors
    private readonly formValidationErrorsSubject = new BehaviorSubject<FormValidationError[]>([]);

    public currentMessage$: Observable<any> = this.messageSubject.asObservable();

    // Add a new Observable for form validation errors
    public formValidationErrors$: Observable<FormValidationError[]> = this.formValidationErrorsSubject.asObservable();

    constructor() {}

    getCurrentMessage(): any {
        return this.messageSubject.getValue();
    }

    // Add a method to get current form validation errors
    getFormValidationErrors(): FormValidationError[] {
        return this.formValidationErrorsSubject.getValue();
    }

    // Add a method to update form validation errors
    updateFormValidationErrors(errors: FormValidationError[]): void {
        console.log('errors in message service', errors);
        this.formValidationErrorsSubject.next(errors);
    }

    // Add a method to clear form validation errors
    clearFormValidationErrors(): void {
        this.formValidationErrorsSubject.next([]);
    }

    updateMessage(message: any): void {
        const currentMessage = this.messageSubject.getValue();
        const updatedMessage = {
            ...currentMessage,
            ...message,
            updatedAt: new Date(),
        };
        this.messageSubject.next(updatedMessage);
    }
    updatePrintableMessage(printableMessage: Partial<SwiftMessage['printableMessage']>): void {
        const currentMessage = this.messageSubject.getValue();
        const updatedMessage = {
            ...currentMessage,
            printableMessage: {
                ...currentMessage.printableMessage,
                ...printableMessage,
            },
            updatedAt: new Date(),
        };
        this.messageSubject.next(updatedMessage);
    }

    updateHeader(header: Partial<SwiftMessage['header']>): void {
        const currentMessage = this.messageSubject.getValue();
        const updatedMessage = {
            ...currentMessage,
            header: { ...currentMessage.header, ...header },
            // headerForm: { ...currentMessage.header, ...header },
            updatedAt: new Date(),
        };
        this.messageSubject.next(updatedMessage);
    }

    updateBody(body: Record<string, any>): void {
        const currentMessage = this.messageSubject.getValue();
        const updatedMessage = {
            ...currentMessage,
            body: { ...currentMessage.body, ...body },
            updatedAt: new Date(),
        };
        this.messageSubject.next(updatedMessage);
    }

    resetBody(): void {
        const currentMessage = this.messageSubject.getValue();
        const updatedMessage = {
            ...currentMessage,
            body: {},
            updatedAt: new Date(),
        };
        this.messageSubject.next(updatedMessage);
    }
    resetForm(): void {
        const initialMessage: SwiftMessage = {
            id: crypto.randomUUID(),
            type: 'MT',
            status: 'PENDING',
            header: {
                category: '',
                messageType: '',
                Mreference: '',
                sender: '',
                receiver: '',
                priority: 'Normal',
                uetr: '',
                finOption: 'standard',
                deliveryOption: 'none',
                userPde: '',
                mur: '',
                slaId: '',
                typeDescription: '',
            },
            body: {},
            createdAt: new Date(),
            updatedAt: new Date(),
            messageType: '',
            lastModified: null,
            bodyForm: {},
            rawFormValues: {
                bodyForm: {},
            },
            headerForm: {
                sender: '',
                receiver: '',
                messageType: '',
                uetr: '',
                priority: 'Normal',
                category: '',
                Mreference: '',
                finOption: 'standard',
                deliveryOption: 'none',
                userPde: '',
                mur: '',
                slaId: '',
                typeDescription: '',
            },
            printableMessage: {
                instance: {
                    pde: '',
                    priority: 'Normal',
                },
                header: {
                    category: '',
                    type: '',
                    sender: '',
                    receiver: '',
                    uetr: '',
                    finOption: 'standard',
                    deliveryOption: 'none',
                    mur: '',
                },
                body: [],
            },
        };

        this.messageSubject.next(initialMessage);
        this.formValidationErrorsSubject.next([]);
    }
    updateStatus(status: MessageStatus): void {
        const currentMessage = this.messageSubject.getValue();
        const updatedMessage = {
            ...currentMessage,
            status,
            updatedAt: new Date(),
        };
        this.messageSubject.next(updatedMessage);
    }

    saveDraft(): void {
        const message = this.messageSubject.getValue();
        // In a real app, this would save to a database
    }

    exportMessage(): void {
        const message = this.messageSubject.getValue();
        // In a real app, this would generate a file for download
    }

    sendToSwift(): void {
        const message = this.messageSubject.getValue();
        // In a real app, this would connect to the SWIFT network API
    }

    disposeMessage(): void {
        const message = this.messageSubject.getValue();
        // In a real app, this would mark the message as disposed or delete it
    }

    getCurrentFormValues(): Observable<any> {
        return new Observable((subscriber) => {
            const currentMessage = this.getCurrentMessage();
            let formValues = {
                header: currentMessage.header,
                body: currentMessage.body,
                rawFormValues: currentMessage.rawFormValues || {},
            };
            subscriber.next(formValues);
            subscriber.complete();
        });
    }

    setRawFormValues(values: any): void {
        const currentMessage = this.messageSubject.getValue();
        const updatedMessage = {
            ...currentMessage,
            rawFormValues: values,
            headerForm: values.headerForm,
            updatedAt: new Date(),
        };
        this.messageSubject.next(updatedMessage);
    }

    loadTemplate(template: any): void {
        console.log('Loading template', template);
        const message = {
            ...this.messageSubject.getValue(),
            header: template.headerForm,
            body: template.bodyForm,
            rawFormValues: {
                bodyForm: template.rawFormValues,
                headerForm: template.headerForm,
            },
            messageType: template.messageType,
            status: 'Template' as MessageStatus,
            updatedAt: new Date(),
            printableMessage: {
                instance: {
                    pde: template.headerForm?.userPde ?? '',
                    priority: template.headerForm?.priority ?? 'Normal',
                },
                header: {
                    category: template.headerForm?.category ?? '',
                    type: template.headerForm?.messageType ?? '',
                    sender: template.headerForm?.sender ?? '',
                    receiver: template.headerForm?.receiver ?? '',
                    uetr: template.headerForm?.uetr ?? '',
                    finOption: template.headerForm?.finOption ?? 'standard',
                    deliveryOption: template.headerForm?.deliveryOption ?? 'none',
                    mur: template.headerForm?.mur ?? '',
                },
                body: [],
            },
            messageContent: template.messageContent,
        };
        this.messageSubject.next(message);
    }
}
