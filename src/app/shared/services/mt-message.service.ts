import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { KeycloakProfile } from 'keycloak-js';
import { Observable, from } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { MessageService } from './message.service';
interface PrintableMessage {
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

interface FormattedMessageField {
    fieldTag: string;
    description: string;
    value: {
        [key: string]: string;
    };
}
export interface MtMessage {
    id: string;
    content: string; // Changed from 'any' to 'string'
    name: string;
    creator: string;
    creationTime: string;
    status: string;
    isDraft?: boolean;
    messageContent?: any;
    context?: string;
    printableMessage?: PrintableMessage;
}

@Injectable({
    providedIn: 'root',
})
export class MtMessageService {
    private readonly baseUrl = 'http://localhost:8094/api/messages';

    private readonly fieldDescriptions: { [key: string]: string } = {
        '20': "Sender's Reference",
        '13C': 'Time Indication',
        '23B': 'Bank Operation Code',
        '23E': 'Instruction Code',
        '26T': 'Transaction Type Code',
        '32A': 'Value Date/Currency/Interbank Settled Amount',
        '33B': 'Currency/Instructed Amount',
        '36': 'Exchange Rate',
        '50K': 'Ordering Customer',
        // Add more field descriptions as needed
    };

    constructor(
        private readonly http: HttpClient,
        private readonly keyclockService: KeycloakService,
        private readonly messageService: MessageService
    ) {}

    getAllMessages(): Observable<any[]> {
        return this.http.get<MtMessage[]>(`${this.baseUrl}/all`);
    }

    getMessageById(id: string): Observable<any> {
        return this.http.get<MtMessage>(`${this.baseUrl}`, {
            params: { id },
        });
    }

    updateMessageContent(data: { messageId: string; messageContent: any }): Observable<MtMessage> {
        return from(this.keyclockService.loadUserProfile()).pipe(
            switchMap((profile: KeycloakProfile) => {
                const formattedMessage = this.formatMessageForDisplay({
                    header: data.messageContent.header,
                    body: data.messageContent.body,
                });

                const updateData = {
                    content: formattedMessage,
                    messageContent: {
                        headerForm: data.messageContent.header,
                        bodyForm: data.messageContent.body,
                        rawFormValues: data.messageContent.rawFormValues ?? {},
                        messageType: data.messageContent.header?.messageType,
                    },
                    printableMessage: this.messageService.getCurrentMessage().printableMessage,
                    performedBy: profile.email ?? '',
                    modifiedTime: new Date().toISOString(),
                };

                return this.http.put<MtMessage>(`${this.baseUrl}/${data.messageId}`, updateData);
            })
        );
    }

    /**
     * Save a message template
     * @param templateData The template data to save
     * @returns An observable with the saved template
     */
    saveDraft(templateData: any): Observable<MtMessage> {
        return from(this.keyclockService.loadUserProfile()).pipe(
            switchMap((profile: KeycloakProfile) => {
                const formattedMessage = this.formatMessageForDisplay({
                    header: templateData.header,
                    body: templateData.body,
                });
                const template = {
                    content: formattedMessage,
                    messageContent: {
                        headerForm: templateData.header,
                        bodyForm: templateData.body,
                        rawFormValues: {
                            bodyForm: templateData.rawFormValues,
                        },
                        messageType: templateData.header.messageType,
                    },
                    printableMessage: this.messageService.getCurrentMessage().printableMessage,
                    creationTime: new Date().toISOString(),
                    status: 'TEMPLATE',
                    queue: 'Template',
                    creator: profile.email ?? '',
                    isDraft: false,
                };
                return this.http.post<MtMessage>(`${this.baseUrl}/template`, template);
            })
        );
    }

    updateMessageStatus(message: any): Observable<MtMessage> {
        return this.http.put<MtMessage>(`${this.baseUrl}/${message.id}/status`, message);
    }

    changeQueue(message: any): Observable<MtMessage> {
        return this.http.put<MtMessage>(`${this.baseUrl}/${message.id}/queue`, message);
    }

    formatMessageForDisplay(message: any): string | undefined {
        if (!message) return;

        let formattedMessage = this.formatHeaderBlocks(message);
        formattedMessage += `{4:\n`;

        // Check if the message has sequences
        const hasSequences =
            message.body &&
            Object.keys(message.body || {}).some((key) => key.includes('_') && !key.endsWith('_elements'));

        if (hasSequences) {
            // Handle message with sequences
            formattedMessage += this.formatSequencedMessage(message.body);
        } else {
            // Handle regular message
            formattedMessage += this.formatRegularMessage(message.body);
        }

        formattedMessage += `-}`;
        return formattedMessage;
    }

    private formatRegularMessage(bodyData: any): string {
        let formattedMessage = '';
        if (!bodyData) return formattedMessage;

        // Sort the keys of the body with special handling for fields 20 and 21
        const sortedEntries = Object.entries(bodyData).sort(([keyA], [keyB]) => {
            // Extract the field numbers (e.g., 'F50K' -> '50')
            const numA = keyA.substring(1).replace(/[a-zA-Z]/g, '');
            const numB = keyB.substring(1).replace(/[a-zA-Z]/g, '');

            // Special handling for fields 20 and 21
            if (numA === '20' || numA === '21') {
                if (numB === '20' || numB === '21') {
                    // If both are 20 or 21, maintain their relative order
                    return parseInt(numA) - parseInt(numB);
                }
                // Field 20 or 21 always comes first
                return -1;
            }
            if (numB === '20' || numB === '21') {
                // Field 20 or 21 always comes first
                return 1;
            }

            // For all other fields, sort by numeric value
            return parseInt(numA) - parseInt(numB);
        });

        // Add body fields
        sortedEntries.forEach(([key, value]) => {
            // Skip _elements fields
            if (key.endsWith('_elements') || key.endsWith('a')) {
                return;
            }

            // Format the value if it exists
            if (value && value.toString().trim() !== '') {
                const fieldNumber = key.substring(1);
                let formattedValue = value;

                // Special handling for F32A field

                // Remove any colons from the formatted value
                formattedValue = formattedValue.toString().replace(/:/g, '');
                formattedValue = formattedValue
                    .toString()
                    .replace(/\/([+-])\//g, '$1') // Replace "/+/" or "/-/" with "+" or "-"
                    .replace(/\/([+-])/g, '$1') // Replace "/+" or "/-" with "+" or "-"
                    .replace(/([+-])\//g, '$1'); // Replace "+/" or "-/" with "+" or "-"

                formattedMessage += `:${fieldNumber}:${formattedValue}\n`;
            }
        });

        return formattedMessage;
    }

    private formatSequencedMessage(bodyData: any): string {
        let formattedMessage = '';
        if (!bodyData) return formattedMessage;

        // Process each sequence
        Object.entries(bodyData).forEach(([sequenceKey, sequenceData]) => {
            // Skip _elements fields
            if (sequenceKey.endsWith('_elements')) {
                return;
            }
            // Only process sequence data if it's an object
            if (typeof sequenceData === 'object' && sequenceData !== null) {
                formattedMessage += this.formatRegularMessage(sequenceData);
            }
        });

        return formattedMessage;
    }

    private formatHeaderBlocks(message: any): string {
        // Check if message and header exist
        if (!message || !message.header) {
            console.warn('Message or message.header is undefined');
            return '{1:F01DEFAULTSENDERXXXX}{2:I100DEFAULTRECVRN}';
        }

        // Extract header properties with fallbacks
        const sender = message.header.sender || 'UNKNOWNSENDER';
        const messageType = message.header.messageType ? message.header.messageType.substring(2) : '000';
        const receiver = message.header.receiver || 'UNKNOWNRECVR';
        const priority = message.header.priority ? message.header.priority.substring(0, 1) : 'N';

        let header = `{1:F01${sender}XXXX}`;
        header += `{2:I${messageType.split('_')[0]}${receiver}${priority}}`;

        // Add UETR if available
        if (message.header.uetr) {
            header += `{3:{121:${message.header.uetr}}`;
        }
        if (message.header.mur) {
            header += `{108:${message.header.mur}}`;
        }
        if (messageType.split('_')[1] === 'STP') {
            header += `{119:STP}`;
        }
        header += `}`;

        return header;
    }

    private formatFieldValue(value: unknown): string {
        if (value === null || value === undefined) {
            return '';
        }

        if (typeof value === 'object') {
            try {
                const cleanValue = Object.entries(value as Record<string, unknown>)
                    .filter(([_, v]) => v !== null && v !== undefined)
                    .reduce<Record<string, unknown>>((acc, [k, v]) => ({ ...acc, [k]: v }), {});
                return Object.keys(cleanValue).length ? JSON.stringify(cleanValue) : '';
            } catch {
                return '';
            }
        }

        // Handle primitive values
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            return value.toString();
        }

        return '';
    }

    createMessage(messageData: any): Observable<any> {
        console.log('Creating message:', messageData);
        return from(this.keyclockService.loadUserProfile()).pipe(
            switchMap((profile: KeycloakProfile) => {
                console.log('formatMessageForDisplayy', messageData);
                const formattedMessage = this.formatMessageForDisplay({
                    header: messageData.header,
                    body: messageData.body,
                });

                const message = {
                    content: formattedMessage,
                    messageContent: {
                        headerForm: messageData.header,
                        bodyForm: messageData.body,
                        rawFormValues: {
                            bodyForm: messageData.rawFormValues,
                        },
                        messageType: messageData.header.messageType,
                    },
                    printableMessage: this.messageService.getCurrentMessage().printableMessage,
                    creationTime: new Date().toISOString(),
                    status: messageData.status,
                    queue: messageData.queue,
                    creator: profile.email ?? '',
                    isDraft: false,
                };

                return this.http.post<any>(`${this.baseUrl}`, message);
            })
        );
    }

    /**
     * Get template messages
     * For backward compatibility, we'll keep the name getDrafts but modify it to return template messages
     */
    getDrafts(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/template`);
    }

    /**
     * Get template messages
     */
    getTemplates(): Observable<any[]> {
        return this.http
            .get<any[]>(`${this.baseUrl}/template`)
            .pipe(map((templates) => templates.filter((template) => template.status === 'TEMPLATE')));
    }

    /**
     * Get messages by queue type
     */
    getMessagesByQueue(queue: string): Observable<any[]> {
        return this.getAllMessages().pipe(map((messages) => messages.filter((message) => message.queue === queue)));
    }

    /**
     * Get sent messages
     */
    getSentMessages(): Observable<any[]> {
        return this.getAllMessages().pipe(
            map((messages) => messages.filter((message) => message.status === 'SENT' || message.status === 'APPROVED'))
        );
    }

    /**
     * Get recent messages
     * Returns most recent messages from all categories, limited to 10 items
     */
    getRecentMessages(): Observable<any[]> {
        return this.getAllMessages().pipe(
            map((messages) => {
                // Sort by creation time descending
                return messages
                    .sort((a, b) => {
                        const dateA = new Date(a.creationTime).getTime();
                        const dateB = new Date(b.creationTime).getTime();
                        return dateB - dateA;
                    })
                    .slice(0, 10); // Limit to 10 most recent messages
            })
        );
    }
}
