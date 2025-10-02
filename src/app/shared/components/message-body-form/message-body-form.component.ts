import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import {
    AbstractControl,
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    ValidatorFn,
    Validators,
} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Currency } from 'app/shared/models/currency.model';
import { PrintableMessage } from 'app/shared/models/swift-message.model';
import { CurrencyService } from 'app/shared/services/currency.service';
import { FormValidationError, MessageService } from 'app/shared/services/message.service';
import { Subscription } from 'rxjs';

import { MatButtonModule } from '@angular/material/button';
import { DateAdapter, MAT_DATE_FORMATS, MatNativeDateModule, NativeDateAdapter } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { BicService } from 'app/shared/services/bic.service';
import { FieldDependencyService } from 'app/shared/services/field-dependency.service';
import { BicSearchModalComponent } from '../bic-search-modal/bic-search-modal.component';
import { MessageBodyFormSkeletonComponent } from './message-body-form-skeleton.component';

// Custom date adapter for YYMMDD format
export class CustomDateAdapter extends NativeDateAdapter {
    format(date: Date): string {
        if (!(date instanceof Date)) {
            return '';
        }
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${year}${month}${day}`;
    }

    parse(value: string): Date | null {
        if (!value) return null;
        if (value.length !== 6) return null;

        const year = parseInt('20' + value.slice(0, 2));
        const month = parseInt(value.slice(2, 4)) - 1;
        const day = parseInt(value.slice(4, 6));

        const date = new Date(year, month, day);
        if (isNaN(date.getTime())) return null;

        return date;
    }
}

// Custom date formats
export const CUSTOM_DATE_FORMATS = {
    parse: {
        dateInput: 'YYMMDD',
    },
    display: {
        dateInput: 'YYMMDD',
        monthYearLabel: 'MMM YYYY',
        dateA11yLabel: 'LL',
        monthYearA11yLabel: 'MMMM YYYY',
    },
};

interface Constraint {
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
    elements?: FieldElement[]; // For nested fields (elements)
    subfields?: FieldDefinition[];
}
interface FieldElement {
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
    elements?: FieldElement[]; // Add elements array for code options
    type?: string; // Type of the element (if needed)
    options?: any[]; // Options for select fields
}

interface FieldDefinition {
    name: string;
    type: string;
    description: string;
    sous_description: string | null;
    minOccurs: string;
    maxOccurs: string;
    isSequence?: boolean; // To identify if field is part of a sequence
    sequenceName?: string; // Name of the sequence (SeqA, SeqB, etc.)
    fields?: FieldDefinition[];
    constraints?: Constraint;
    elements?: FieldElement[];
    splitElements?: string[];
    options?: BankOperationCode[];
    subfields?: FieldDefinition[]; // For nested fields (elements)
}

interface SequenceInstance {
    id: string;
    sequenceName: string;
    sequenceDescription: string;
    maxOccurs: string;
    minOccurs: string;
    fields: any;
}
interface SequenceField extends FieldDefinition {
    fields: FieldDefinition[]; // Sequence must have fields
    sequenceName: string; // Required for sequence
    isSequence: true; // Always true for sequences
}
interface BICCode {
    code: string;
    institutionName: string;
    city: string;
    country: string;
    address: string;
}
interface BankOperationCode {
    code: string;
    description: string;
}
interface InstructionCode {
    code: string;
    description: string;
}

interface ChargeCode {
    code: string;
    description: string;
}
@Component({
    selector: 'app-message-body-form',
    templateUrl: './message-body-form.component.html',
    styleUrls: ['./message-body-form.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatIconModule,
        MatButtonModule,
        MatExpansionModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MessageBodyFormSkeletonComponent,
    ],
    providers: [
        { provide: DateAdapter, useClass: CustomDateAdapter },
        { provide: MAT_DATE_FORMATS, useValue: CUSTOM_DATE_FORMATS },
    ],
})
export class MessageBodyFormComponent implements OnInit, OnDestroy {
    Object: any = Object;

    // Track expanded sequences
    expandedSequences: { [key: string]: boolean } = {};
    fieldInstances: { [fieldName: string]: string[] } = {};
    fieldInstanceCounter = 0;
    // Method to toggle sequence expansion
    toggleSequence(sequenceName: string, instanceId: string): void {
        const key = `${sequenceName}_${instanceId}`;
        this.expandedSequences[key] = !this.expandedSequences[key];
    }
    initializeFieldInstances() {
        this.fields.forEach((field) => {
            if (field.maxOccurs === 'unbounded' || parseInt(field.maxOccurs) > 1) {
                this.fieldInstances[field.name] = [`${field.name}_0`];

                // Add initial control to form
                this.addFormControlForField(field, `${field.name}_0`);
            }
        });
    }
    // Add a new instance of a repeatable field
    addFieldInstance(fieldName: string) {
        const field = this.fields.find((f) => f.name === fieldName);
        if (!field) return;

        this.fieldInstanceCounter++;
        const instanceId = `${fieldName}_${this.fieldInstanceCounter}`;

        if (!this.fieldInstances[fieldName]) {
            this.fieldInstances[fieldName] = [];
        }

        this.fieldInstances[fieldName].push(instanceId);

        // Add new form control for this instance
        this.addFormControlForField(field, instanceId);
    }

    // Remove an instance of a repeatable field
    removeFieldInstance(fieldName: string, instanceId: string) {
        const index = this.fieldInstances[fieldName].indexOf(instanceId);
        if (index > -1) {
            this.fieldInstances[fieldName].splice(index, 1);

            // Remove form control
            this.bodyForm.removeControl(instanceId);

            // If this was a select field with subfields, also remove any related controls
            const field = this.fields.find((f) => f.name === fieldName);
            if (field && field.type === 'select') {
                // Clean up any subfield controls that were created for this instance
                this.cleanupSubfieldControls(instanceId);
            }
        }
    }
    addFormControlForField(field: FieldDefinition, instanceId: string) {
        let validators = [];

        if (field.minOccurs === '1' || this.isFieldRequired(field.name)) {
            validators.push(Validators.required);
        }

        if (field.constraints?.minLength) {
            validators.push(Validators.minLength(parseInt(field.constraints.minLength)));
        }

        if (field.constraints?.maxLength) {
            validators.push(Validators.maxLength(parseInt(field.constraints.maxLength)));
        }

        if (field.constraints?.pattern) {
            const pattern = field.constraints?.pattern;
            if (pattern) {
                validators.push(Validators.pattern(pattern));
            }
        }

        this.bodyForm.addControl(instanceId, new FormControl('', validators));
    }

    // Clean up any subfield controls when removing a field instance
    cleanupSubfieldControls(instanceId: string) {
        // Implementation depends on how your subfield controls are named
        // This is just a placeholder
        const relatedControls = [];
        for (const controlName of Object.keys(this.bodyForm.controls)) {
            if (controlName.startsWith(instanceId + '_')) {
                relatedControls.push(controlName);
            }
        }

        relatedControls.forEach((controlName) => {
            this.bodyForm.removeControl(controlName);
        });
    }

    // Get all instances of a field
    getFieldInstances(fieldName: string): string[] {
        if (this.fieldInstances[fieldName]) {
            return this.fieldInstances[fieldName];
        }

        // If not a repeatable field, create a default entry
        if (!this.fieldInstances[fieldName]) {
            this.fieldInstances[fieldName] = [fieldName];
        }

        return this.fieldInstances[fieldName];
    }

    // Get the count of instances for a field
    getFieldInstanceCount(fieldName: string): number {
        if (this.fieldInstances[fieldName]) {
            return this.fieldInstances[fieldName].length;
        }
        return 1;
    }

    // Get the control name for a field instance
    getFieldInstanceName(fieldName: string, instanceId: string): string {
        if (fieldName === instanceId) {
            return fieldName;
        }
        return instanceId;
    }

    // Get the first instance ID of a field (useful for subfields)
    getFirstInstanceId(fieldName: string): string {
        if (this.fieldInstances[fieldName] && this.fieldInstances[fieldName].length > 0) {
            return this.fieldInstances[fieldName][0];
        }
        return fieldName;
    }

    // Parse string to integer safely
    parseInt(value: string): number {
        if (!value) return 1;
        const parsed = Number.parseInt(value);
        return isNaN(parsed) ? 1 : parsed;
    }
    // Method to check if a sequence is expanded
    isSequenceExpanded(sequenceName: string, instanceId: string): boolean {
        const key = `${sequenceName}_${instanceId}`;
        return this.expandedSequences[key] || false;
    }

    // Method to get maxOccurs for a sequence
    getMaxOccurs(sequenceName: string): string {
        if (!this.sequences[sequenceName] || this.sequences[sequenceName].length === 0) {
            return '1';
        }
        // Return the actual maxOccurs value (can be a number or "unbounded")
        return this.sequences[sequenceName][0].maxOccurs || '1';
    }
    getMinOccurs(sequenceName: string): string {
        if (!this.sequences[sequenceName] || this.sequences[sequenceName].length === 0) {
            return '1';
        }
        // Return the actual minOccurs value (can be a number or "unbounded")
        return this.sequences[sequenceName][0].minOccurs || '1';
    }

    @Input() mode: string = 'prompted';
    @Input() messageType: string = '';
    @Input() isLoading: boolean = false;
    @Input() loadingSkeleton = false;

    bodyForm: FormGroup;
    currencies: Currency[] = []; // List of currencies
    fields: FieldDefinition[] = [];
    sequences: { [key: string]: SequenceInstance[] } = {}; // Store multiple instances of each sequence
    bicCodes: any[] = [];
    signOptions = ['+', '-'];
    bankOperationCodes: BankOperationCode[] = [
        { code: '', description: 'None' },
        { code: 'CRED', description: 'Normal credit transfer' },
        { code: 'CRTS', description: 'Test message' },
        { code: 'SPAY', description: 'SWIFTPay' },
        { code: 'SPRI', description: 'Priority' },
        { code: 'SSTD', description: 'Standard' },
    ];
    instructionCodes: InstructionCode[] = [
        { code: '', description: 'None' },
        { code: 'CHQB', description: 'Cheque' },
        { code: 'CORT', description: 'Corporate Trade' },
        { code: 'HOLD', description: 'Hold' },
        { code: 'INTC', description: 'Intra-Company Payment' },
        { code: 'PHOB', description: 'Phone Beneficiary' },
        { code: 'PHOI', description: 'Phone Intermediary' },
        { code: 'PHON', description: 'Telephone' },
        { code: 'REPA', description: 'Related Payment' },
        { code: 'SDVA', description: 'Same Day Value' },
        { code: 'TELB', description: 'Telecommunication' },
        { code: 'TELE', description: 'Telecommunication' },
        { code: 'TELI', description: 'Telecommunication' },
    ];

    chargeCodes: ChargeCode[] = [
        { code: '', description: 'None' },
        { code: 'BEN', description: 'Beneficiary' },
        { code: 'OUR', description: 'Our customer charged' },
        { code: 'SHA', description: 'Shared charges' },
    ];
    private readonly subscription: Subscription = new Subscription();

    constructor(
        private readonly fb: FormBuilder,
        private readonly messageService: MessageService,
        private readonly currencyService: CurrencyService,
        private readonly http: HttpClient,
        private readonly cdr: ChangeDetectorRef,
        private readonly fieldDependency: FieldDependencyService,
        private readonly dialog: MatDialog,
        private readonly bicService: BicService
    ) {
        this.bodyForm = this.fb.group({});
    }
    // Add this method to check field visibility
    isFieldVisible(fieldName: string): boolean {
        if (!this.messageType) return true;
        return this.fieldDependency.shouldShowField(fieldName, this.bodyForm.value, this.messageType);
    }

    // Add this method to check if field is required
    isFieldRequired(fieldName: string): boolean {
        if (!this.messageType) return false;
        return this.fieldDependency.isFieldRequired(fieldName, this.bodyForm.value, this.messageType);
    }
    ngOnInit(): void {
        if (this.messageType) {
            this.initializeForm();
        }

        this.subscription.add(
            this.messageService.currentMessage$.subscribe((message: any) => {
                // Check if message and message type exist
                if (!message || !message.header || !message.header.messageType) {
                    console.warn('Message or message type is undefined');
                    this.isLoading = false;
                    return;
                }

                const newMessageType = message.header.messageType;
                if (this.messageType !== newMessageType) {
                    this.messageType = newMessageType;

                    // Make sure we have a valid message type before loading fields
                    if (this.messageType) {
                        this.loadFieldsForMessageType(this.messageType)
                            .then(() => {
                                if (message.rawFormValues) {
                                    this.restoreFormValues(message.rawFormValues);
                                    this.messageService.getCurrentFormValues().subscribe((formValues: any) => {
                                        this.prepareAndUpdatePrintableMessage(formValues);
                                    });
                                }
                                this.isLoading = false;
                            })
                            .catch((error) => {
                                console.error('Error loading fields for message type:', error);
                                this.isLoading = false;
                            });
                    } else {
                        console.warn('Invalid message type');
                        this.isLoading = false;
                    }
                } else {
                    this.isLoading = false;
                }
            })
        );

        this.subscription.add(
            this.bodyForm.valueChanges.subscribe((values) => {
                if (this.messageType) {
                    this.fieldDependency.processFormValues(this.messageType, values);
                }
                this.messageService.setRawFormValues({
                    ...this.messageService.getCurrentMessage().rawFormValues,
                    bodyForm: this.bodyForm.value,
                });

                const formattedValues: Record<string, any> = {};

                // Process regular fields (non-sequence)
                Object.entries(values).forEach(([key, value]) => {
                    // Skip sequence fields and _elements fields
                    if (key.includes('Seq') || key.endsWith('_elements')) {
                        return;
                    }

                    const field = this.fields.find((f) => f.name === key);
                    if (!field) return;

                    // Handle fields ending with 'a'
                    if (key.endsWith('a')) {
                        const selectedValue = this.bodyForm.get(key)?.value;
                        const baseFieldName = key.replace(
                            'a',
                            selectedValue.slice(-1) // This will correctly get the last character
                        );
                        const elementsKey = `${baseFieldName}_elements`;
                        if (values[elementsKey]) {
                            const elements = values[elementsKey] as Record<string, string>;
                            const hasValues = Object.values(elements).some((v) => v && v.toString().trim() !== '');

                            if (hasValues) {
                                const elementValues = this.formatElementValues(
                                    elements,
                                    field.constraints?.elements ?? []
                                );
                                const sepSuffix = field.constraints?.SepSuffix ?? '\n';
                                formattedValues[baseFieldName] = elementValues.join(sepSuffix);
                            }
                        }
                        return;
                    }

                    // Handle fields with elements
                    const elementsKey = `${key}_elements`;
                    if (values[elementsKey]) {
                        const elements = values[elementsKey] as Record<string, string>;
                        const hasValues = Object.values(elements).some((v) => v && v.toString().trim() !== '');

                        if (hasValues) {
                            if (key === 'F32A' || key === 'F32B' || key === 'F33B') {
                                formattedValues[key] = `${elements['Currency']}${elements['Amount']}`;
                            } else if (key === 'F13C') {
                                formattedValues[key] =
                                    `${elements['Code']}${elements['Time indication']}${elements['Sign']}${elements['Time offset']}`;
                            } else {
                                const elementValues = this.formatElementValues(
                                    elements,
                                    field.constraints?.elements ?? []
                                );
                                const sepSuffix = field.constraints?.SepSuffix ?? '/';
                                formattedValues[key] = elementValues.join(sepSuffix);
                            }
                        }
                        return;
                    }

                    // Handle regular fields
                    if (field.type === 'select') {
                        formattedValues[key] = value;
                        if (typeof value === 'object' && value !== null) {
                            const fieldValues = Object.values(value).filter(
                                (v) => v !== null && v !== undefined && v !== ''
                            );
                            const sepSuffix = field.constraints?.SepSuffix ?? '/';
                            formattedValues[key] = fieldValues.join(sepSuffix);
                        }
                    } else if (typeof value === 'object' && value !== null) {
                        const fieldValues = Object.values(value).filter(
                            (v) => v !== null && v !== undefined && v !== ''
                        );
                        const sepSuffix = field.constraints?.SepSuffix ?? '/';
                        formattedValues[key] = fieldValues.join(sepSuffix);
                    } else if (value !== null && value !== undefined && value !== '') {
                        formattedValues[key] = value;
                    }
                });

                // Process sequence fields
                Object.entries(values).forEach(([key, value]) => {
                    if (!key.includes('Seq')) return;

                    const sequenceData = value as Record<string, any>;
                    const sequenceValues: Record<string, any> = {};

                    // Get the sequence name and instance ID
                    const [sequenceName, sequenceId] = key.split('_');
                    const sequenceInstance = this.sequences[sequenceName]?.find((seq) => seq.id === sequenceId);
                    if (!sequenceInstance) return;

                    // Process each field in the sequence
                    Object.entries(sequenceData).forEach(([fieldKey, fieldValue]) => {
                        // Handle _elements fields
                        if (fieldKey.endsWith('_elements')) {
                            const baseFieldName = fieldKey.replace('_elements', '');
                            const field = sequenceInstance.fields.find(
                                (f: FieldDefinition) => f.name === baseFieldName
                            );
                            if (!field) return;

                            if (fieldValue && typeof fieldValue === 'object') {
                                const elements = fieldValue as Record<string, string>;
                                const hasValues = Object.values(elements).some((v) => v && v.toString().trim() !== '');

                                if (hasValues) {
                                    const formattedValues = this.formatElementValues(
                                        elements,
                                        field.constraints?.elements ?? []
                                    );
                                    const sepSuffix = field.constraints?.SepSuffix ?? '';
                                    sequenceValues[baseFieldName] = formattedValues.join(sepSuffix);
                                }
                            }
                            return;
                        }

                        const field = sequenceInstance.fields.find((f: FieldDefinition) => f.name === fieldKey);
                        if (!field) return;
                        // Handle fields ending with 'a'
                        if (fieldKey.endsWith('a')) {
                            const baseFieldName = fieldKey.replace('a', fieldValue.slice(-1));
                            const elementsKey = `${baseFieldName}_elements`;

                            // First check if there's a direct value in sequenceData for the baseFieldName
                            if (sequenceData[baseFieldName] && typeof sequenceData[baseFieldName] === 'string') {
                                sequenceValues[baseFieldName] = sequenceData[baseFieldName];
                                return;
                            }

                            // If no direct value, check for elements
                            if (sequenceData[elementsKey]) {
                                // Check if the value is a simple string

                                if (typeof sequenceData[elementsKey] === 'string') {
                                    sequenceValues[baseFieldName] = sequenceData[elementsKey];
                                } else {
                                    // Handle the case where it's an elements object
                                    const elements = sequenceData[elementsKey] as Record<string, string>;
                                    const hasValues = Object.values(elements).some(
                                        (v) => v && v.toString().trim() !== ''
                                    );

                                    if (hasValues) {
                                        const formattedValues = this.formatElementValues(
                                            elements,
                                            field.constraints?.elements ?? []
                                        );
                                        const sepSuffix = field.constraints?.SepSuffix ?? '\n';
                                        sequenceValues[baseFieldName] = formattedValues.join(sepSuffix);
                                    }
                                }
                            }
                            return;
                        }

                        // Handle fields with elements
                        const elementsKey = `${fieldKey}_elements`;
                        if (sequenceData[elementsKey]) {
                            const elements = sequenceData[elementsKey] as Record<string, string>;
                            const hasValues = Object.values(elements).some((v) => v && v.toString().trim() !== '');

                            if (hasValues) {
                                if (fieldKey === 'F32A' || fieldKey === 'F32B' || fieldKey === 'F33B') {
                                    sequenceValues[fieldKey] = `${elements['Currency']}${elements['Amount']}`;
                                } else if (fieldKey === 'F13C') {
                                    sequenceValues[fieldKey] =
                                        `${elements['Code']}${elements['Time indication']}${elements['Sign']}${elements['Time offset']}`;
                                } else {
                                    const formattedValues = this.formatElementValues(
                                        elements,
                                        field.constraints?.elements ?? []
                                    );
                                    const sepSuffix = field.constraints?.SepSuffix ?? '/';
                                    sequenceValues[fieldKey] = formattedValues.join(sepSuffix);
                                }
                            }
                            return;
                        }

                        // Handle regular fields in sequence
                        if (fieldValue && fieldValue.toString().trim() !== '') {
                            if (field.type === 'select') {
                                sequenceValues[fieldKey] = fieldValue;
                                if (typeof fieldValue === 'object' && fieldValue !== null) {
                                    const fieldValues = Object.values(fieldValue).filter(
                                        (v) => v !== null && v !== undefined && v !== ''
                                    );
                                    const sepSuffix = field.constraints?.SepSuffix ?? '/';
                                    sequenceValues[fieldKey] = fieldValues.join(sepSuffix);
                                }
                            } else {
                                sequenceValues[fieldKey] = fieldValue;
                            }
                        }
                    });

                    // Add the sequence values to the formatted values
                    if (Object.keys(sequenceValues).length > 0) {
                        formattedValues[key] = sequenceValues;
                    }
                });
                if (Object.keys(formattedValues).length > 0) {
                    this.messageService.updateBody(formattedValues);
                }

                this.collectAndUpdateFormValidationErrors();

                // Add this at the end of the valueChanges subscription
                this.messageService.getCurrentFormValues().subscribe((formValues) => {
                    this.prepareAndUpdatePrintableMessage(formValues);
                });
            })
        );
        this.subscription.add(
            this.currencyService.getCurrencies().subscribe((currency) => {
                this.currencies = currency;
            })
        );

        this.loadBics();
    }
    getFormatErrorMessage(format: string): string {
        // Skip validation messages for date and time formats
        if (format === 'YYMMDD' || format === 'HHMM') {
            return '';
        }

        // Check for predefined formats with specific error messages
        if (format === '4*35x') {
            return 'Up to 4 lines, each with a maximum of 35 characters.';
        }
        if (format === '4!a2!a2!c[3!c]') {
            return 'Valid BIC code: 4 letters (bank) + 2 letters (country) + 2 letters/numbers (location) + optional 3 letters/numbers (branch).';
        }
        if (format === '5n') {
            return 'Two numbers separated by a slash, each up to 5 digits.';
        }
        if (format === '3!a15d') {
            return '3-letter currency code followed by an amount (up to 15 digits, with optional decimal).';
        }
        if (format === '3!a') {
            return 'Charge code must be one of: SHA, BEN, OUR.';
        }

        // Handle formats that start with a slash
        if (format.startsWith('/')) {
            return 'Invalid format. Format must start with a valid identifier, not a slash.';
        }

        let message = 'Invalid format. Expected: ';
        const formatRegex = /(\d+)!?([nacexdyz])/g;
        let match;

        while ((match = formatRegex.exec(format)) !== null) {
            const length = parseInt(match[1], 10);
            const type = match[2];
            switch (type) {
                case 'n':
                    message += `${length} digits`;
                    break;
                case 'a':
                    message += `${length} uppercase letters`;
                    break;
                case 'c':
                    message += `${length} alphanumeric characters`;
                    break;
                case 'e':
                    message += `${length} SWIFT extended characters`;
                    break;
                case 'x':
                    message += `${length} SWIFT x-set characters`;
                    break;
                case 'y':
                    message += `${length} EDIFACT set characters`;
                    break;
                case 'z':
                    message += `${length} any characters`;
                    break;
                case 'd':
                    message += `${length} decimal digits`;
                    break;
                default:
                    message += `${length} characters`;
                    break;
            }

            message += format.includes('!') ? ' (mandatory)' : ' (optional)';
            message += ', ';
        }

        // If no matches were found using the regex, return a more generic message
        if (message === 'Invalid format. Expected: ') {
            return 'Invalid format pattern.';
        }

        return message.slice(0, -2); // Remove trailing comma and space
    }
    private collectAndUpdateFormValidationErrors(): void {
        const validationErrors: FormValidationError[] = [];

        this.checkFormGroupValidation(this.bodyForm, '', validationErrors);

        this.messageService.updateFormValidationErrors(validationErrors);
    }

    private checkFormGroupValidation(formGroup: FormGroup, parentPath: string, errors: FormValidationError[]): void {
        Object.keys(formGroup.controls).forEach((key) => {
            const control = formGroup.get(key);
            const path = parentPath ? `${parentPath}.${key}` : key;
            if (control instanceof FormGroup && key.includes('Seq') && key.includes('_')) {
                // Check if this is a sequence group

                const [sequenceName, sequenceId] = key.split('_');
                const sequence = this.sequences[sequenceName]?.find((seq) => seq.id === sequenceId);

                // Process fields within the sequence
                if (sequence) {
                    console.log('key', key, 'control', control, 'errors', errors);
                    this.checkFormGroupValidation(control, key, errors);
                }
            } else if (control && control.errors) {
                // Handle sequence fields
                if (parentPath.includes('Seq') && parentPath.includes('_')) {
                    const [sequenceName, sequenceId] = parentPath.split('_');
                    const sequence = this.sequences[sequenceName]?.find((seq) => seq.id === sequenceId);
                    let seqField: FieldDefinition | undefined;
                    if (sequence) {
                        console.log('keykeykey', key);
                        if (key.endsWith('_elements')) {
                            const baseFieldName = key.replace('_elements', '');
                            seqField = sequence.fields.find((f: FieldDefinition) => f.name === baseFieldName);
                        } else {
                            seqField = sequence.fields.find((f: FieldDefinition) => f.name === key);
                        }
                        if (seqField) {
                            const isRequired = seqField.minOccurs === '1';
                            const hasActualErrors = Object.keys(control.errors).some(
                                (errorKey) => errorKey !== 'required'
                            );

                            if (isRequired || hasActualErrors) {
                                key = key.replace('_elements', '');
                                errors.push({
                                    fieldName: `${parentPath}.${key}`,
                                    errors: control.errors,
                                    fieldDescription: seqField.description,
                                });
                            }
                        }
                    }
                } else {
                    // Handle regular fields

                    const fieldName = key.replace('_elements', '');
                    const field = this.fields.find((f) => f.name === fieldName);

                    if (field) {
                        const isRequired = field.minOccurs === '1';
                        const hasActualErrors = Object.keys(control.errors).some((errorKey) => errorKey !== 'required');

                        if (isRequired || hasActualErrors) {
                            errors.push({
                                fieldName: path,
                                errors: control.errors,
                                fieldDescription: field.description,
                            });
                        }
                    }
                }
            }
        });
    }

    private restoreFormValues(values: any): void {
        if (!values || !values.bodyForm || typeof values.bodyForm !== 'object') {
            console.warn('No valid bodyForm data found in values to restore.');
            return;
        }
        const bodyFormData = values.bodyForm.bodyForm || values.bodyForm;

        // Check if bodyFormData contains sequences or regular fields or both
        const containsSequences = Object.keys(bodyFormData).some((key) => key.includes('_') && key.includes('Seq'));
        if (containsSequences) {
            Object.entries(bodyFormData).forEach(([key, value]) => {
                if (key.includes('_') && key.includes('Seq')) {
                    const [seqName, seqId] = key.split('_');
                    // Find any sequence group with this name
                    const sequenceGroup = Object.keys(this.bodyForm.controls).find((k) => k.startsWith(seqName + '_'));
                    if (sequenceGroup) {
                        const group = this.bodyForm.get(sequenceGroup) as FormGroup;
                        if (group) {
                            // Restore the values into this group
                            if (value && typeof value === 'object') {
                                Object.entries(value).forEach(([fieldKey, fieldValue]) => {
                                    const fieldControl = group.get(fieldKey);
                                    if (fieldControl) {
                                        fieldControl.setValue(fieldValue, {
                                            emitEvent: false,
                                        });
                                    }
                                });
                            }
                        }
                    }
                }
            });
        } else {
            // Handle non-sequence fields
            Object.entries(bodyFormData).forEach(([key, value]) => {
                const control = this.bodyForm.get(key);

                if (control) {
                    control.setValue(value, { emitEvent: false });
                }
            });
        }

        // Trigger change detection for the first field
        this.cdr.detectChanges();
    }

    private loadBics(): void {
        this.bicService.getBicList().subscribe({
            next: (data) => {
                this.bicCodes = data;
            },
            error: (err) => console.error('Error loading BICs:', err),
        });
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    private loadFieldsForMessageType(messageType: string): Promise<void> {
        if (messageType) {
            return new Promise((resolve, reject) => {
                this.http.get<any>(`assets/json_format_test/${messageType}.json`).subscribe({
                    next: (data) => {
                        if (!data?.sequence) {
                            console.error('Invalid data format:', data);
                            reject(new Error('Invalid data format'));
                            return;
                        }
                        this.sequences = {};
                        this.fields = this.flattenFields(data.sequence ?? []);
                        this.rebuildForm();

                        // Apply field dependencies after form is rebuilt
                        this.applyInitialFieldDependencies();

                        resolve();
                    },
                    error: (error) => {
                        console.error('Error loading fields:', error);
                        reject(error);
                    },
                });
            });
        }
    }

    private applyInitialFieldDependencies(): void {
        if (this.messageType) {
            // Process initial form values to set correct visibility
            this.fieldDependency.processFormValues(this.messageType, this.bodyForm.value);
        }
    }
    private flattenFields(fields: any[]): FieldDefinition[] {
        if (!Array.isArray(fields)) {
            console.error('Fields is not an array:', fields);
            return [];
        }
        const flattened: any[] = [];
        fields.forEach((field) => {
            const minOccurs = field?.minOccurs;
            const maxOccurs = field?.maxOccurs;
            if (/^Seq[A-Z]$/.test(field.name)) {
                // This is a top-level sequence (SeqA, SeqB, etc.)
                this.processSequence(field, flattened, minOccurs, maxOccurs);
                return;
            }
            if (Array.isArray(field)) {
                field.forEach((element) => {
                    this.processField(element, flattened, minOccurs, maxOccurs);
                });
                return;
            }

            this.processField(field, flattened, minOccurs, maxOccurs);
        });

        return flattened;
    }

    private processSequence(field: any, flattened: any[], minOccurs: string, maxOccurs: string): void {
        if (!this.sequences[field.name]) {
            this.sequences[field.name] = [
                {
                    id: crypto.randomUUID(),
                    fields: field.fields.map((seqField: any) => ({
                        fields: seqField.fields ?? [],
                        constraints: this.processConstraints(seqField.constraints),
                        description: seqField.description,
                        name: seqField.name,
                        type: seqField.type,
                        minOccurs: seqField.minOccurs,
                        maxOccurs: seqField.maxOccurs,
                        sous_description: seqField.sous_description,
                    })),
                    sequenceName: field.name,
                    sequenceDescription: field.description,
                    minOccurs: field.minOccurs,
                    maxOccurs: field.maxOccurs,
                },
            ];
        }

        this.sequences[field.name].forEach((sequence) => {
            sequence.fields = this.flattenFields(sequence.fields ?? []);
            flattened.push(sequence.fields);
        });
    }

    private processField(field: any, flattened: FieldDefinition[], minOccurs: string, maxOccurs: string): void {
        if (field.fields?.length > 1) {
            this.processFieldWithSubfields(field, flattened, minOccurs, maxOccurs);
            return;
        }

        if (field.fields?.length === 1) {
            this.processSingleNestedField(field, flattened, minOccurs, maxOccurs);
            return;
        }

        this.processRegularField(field, flattened, minOccurs, maxOccurs);
    }

    private processFieldWithSubfields(
        field: any,
        flattened: FieldDefinition[],
        minOccurs: string,
        maxOccurs: string
    ): void {
        const processedField: FieldDefinition = {
            name: field.name,
            type: 'select',
            description: field.description,
            sous_description: null,
            constraints: this.processConstraints(field.constraints),
            elements: [],
            fields: field.fields.map((subfield: any) => {
                // Determine the source for splitting
                let splitSource = null;
                if (subfield.sous_description && subfield.sous_description.includes('-')) {
                    splitSource = subfield.sous_description;
                } else if (subfield.description && subfield.description.includes('-')) {
                    subfield.sous_description = subfield.description;
                    splitSource = subfield.description;
                }

                // Process split elements
                const splitElements = splitSource ? splitSource.split(' - ').map((el: string) => el.trim()) : undefined;

                // Process elements
                let elements = subfield.constraints?.elements ?? [];
                if (splitElements && elements.length === splitElements.length) {
                    elements = elements.map((el: any, idx: number) => ({
                        ...el,
                        name: splitElements[idx],
                    }));
                }

                // Create processed subfield
                const processedSubfield = {
                    name: subfield.name,
                    type: 'text',
                    description: subfield.description,
                    sous_description: subfield.description ?? null,
                    constraints: this.processConstraints(subfield.constraints),
                    elements,
                    fields: [],
                    minOccurs: subfield?.minOccurs,
                    maxOccurs: subfield?.maxOccurs,
                    splitElements,
                };

                // Assign element names if needed
                if (processedSubfield.constraints?.elements?.length > 0) {
                    this.assignElementNames(processedSubfield);
                }

                return processedSubfield;
            }),
            minOccurs,
            maxOccurs,
        };

        flattened.push(processedField);
    }

    private processSingleNestedField(
        field: any,
        flattened: FieldDefinition[],
        minOccurs: string,
        maxOccurs: string
    ): void {
        const nestedField = field.fields[0];
        const processedField: FieldDefinition = {
            name: nestedField.name,
            type: nestedField.type,
            description: field.description,
            sous_description: nestedField.description,
            constraints: this.processConstraints(nestedField.constraints),
            elements: nestedField.elements ?? [],
            fields: [nestedField],
            minOccurs,
            maxOccurs,
            options: nestedField.options,
        };

        if (nestedField.constraints?.elements) {
            processedField.splitElements = this.processSplitElements(nestedField);
            this.assignElementNames(processedField);
        }

        flattened.push(processedField);
    }
    public getFilteredOptions(fieldName: string, options: any[]): any[] {
        if (!this.messageType || !options || !options.length) {
            return options;
        }

        const formValues = this.bodyForm.value;
        const rules = this.fieldDependency.getRulesForMessageType(this.messageType);

        // Find rules that might restrict this field's options
        const relevantRules = rules.filter((rule) =>
            rule.conditions.some((condition) =>
                condition.affectedFields.some(
                    (af) =>
                        af.field.startsWith(`${fieldName}.`) || // handles rules like F23E.TELI
                        af.field === fieldName
                )
            )
        );

        if (!relevantRules.length) {
            return options;
        }

        // Start with all options
        let filteredOptions = [...options];

        // Apply each rule
        relevantRules.forEach((rule) => {
            const controlValue = formValues[rule.controllingField];

            if (controlValue) {
                const matchedCondition = rule.conditions.find((condition) =>
                    typeof condition.value === 'string'
                        ? condition.value === controlValue
                        : (condition.value as RegExp).test(controlValue as string)
                );

                if (matchedCondition) {
                    // Get specific option codes that should be hidden
                    const codesToHide = matchedCondition.affectedFields
                        .filter((af) => af.action === 'hide' && af.field.startsWith(`${fieldName}.`))
                        .map((af) => af.field.split('.')[1]);

                    if (codesToHide.length) {
                        // Filter out options that should be hidden
                        filteredOptions = filteredOptions.filter((option) => !codesToHide.includes(option.code));
                    }

                    // If the entire field should be hidden, return empty array
                    if (matchedCondition.affectedFields.some((af) => af.field === fieldName && af.action === 'hide')) {
                        filteredOptions = [];
                    }
                }
            }
        });

        return filteredOptions;
    }
    private processRegularField(field: any, flattened: FieldDefinition[], minOccurs: string, maxOccurs: string): void {
        const processedField: FieldDefinition = {
            name: field.name,
            type: field.name === 'F23B' || field.name === 'F23E' ? 'select' : field.type || 'text',
            description: field.description,
            sous_description: null,
            constraints: this.processConstraints(field.constraints),
            elements: field.elements ?? [],
            fields: [],
            minOccurs,
            maxOccurs,
        };

        // Process split elements if they exist
        if (field.constraints?.elements?.length > 0) {
            processedField.splitElements = this.processSplitElements(field);
            this.assignElementNames(processedField);
        }
        // Set options for specific fields
        if (field.name === 'F23B' || field.name === 'F23') {
            processedField.options = this.bankOperationCodes;
        } else if (field.name === 'F23E') {
            processedField.options = this.instructionCodes;
        } else if (field.name === 'F71A') {
            processedField.options = this.chargeCodes;
        }

        // Handle case where splitElements exist but no elements
        if (field.splitElements?.length > 0 && (!field.elements || field.elements.length === 0)) {
            processedField.elements = field.splitElements.map((name: string) => ({
                name,
                minLength: null,
                maxLength: null,
                pattern: null,
                finFormat: null,
                SepSuffix: null,
                MetaType: null,
                LogicalType: null,
                Tag: null,
                minOccurs: '1',
                maxOccurs: '1',
            }));
        }

        flattened.push(processedField);
    }

    private processConstraints(constraints: any): Constraint {
        if (!constraints) return {} as Constraint;

        return {
            name: constraints.name ?? '',
            minLength: constraints.minLength ?? null,
            maxLength: constraints.maxLength ?? null,
            pattern: constraints.pattern ?? null,
            finFormat: constraints.finFormat ?? null,
            SepSuffix: constraints.SepSuffix ?? null,
            MetaType: constraints.MetaType ?? null,
            LogicalType: constraints.LogicalType ?? null,
            Tag: constraints.Tag ?? null,
            minOccurs: constraints.minOccurs,
            maxOccurs: constraints.maxOccurs,
            elements:
                constraints.elements?.map((element: any) => ({
                    ...element,
                    name: element.name ?? '',
                })) ?? [],
        };
    }

    private processSequenceElements(elements: any[] | undefined): FieldElement[] {
        if (!elements) return [];

        return elements.map((element) => ({
            name: element.name ?? '',
            minLength: element.minLength ?? null,
            maxLength: element.maxLength ?? null,
            pattern: element.pattern ?? null,
            finFormat: element.finFormat ?? null,
            SepSuffix: element.SepSuffix ?? null,
            MetaType: element.MetaType ?? null,
            LogicalType: element.LogicalType ?? null,
            Tag: element.Tag ?? null,
            minOccurs: element.minOccurs ?? '0',
            maxOccurs: element.maxOccurs ?? '1',
            elements: element.elements ? this.processSequenceElements(element.elements) : undefined,
            type: element.type,
            options: element.options,
        }));
    }

    private processSplitElements(field: any): string[] {
        if (!field.description) return [];
        return field.description.split(' - ').map((el: string) => el.trim());
    }

    private assignElementNames(field: any): void {
        if (!field.splitElements || !field.constraints?.elements) {
            return;
        }

        if (field.splitElements.length === field.constraints.elements.length) {
            field.constraints.elements = field.constraints.elements.map((element: FieldElement, index: number) => {
                const updatedElement = { ...element };
                updatedElement.name = field.splitElements[index];
                return updatedElement;
            });
        } else {
            console.warn(
                `Mismatch between split elements (${field.splitElements.length}) and constraint elements (${field.constraints.elements.length}) for field ${field.name}`
            );
        }
    }

    private getFieldValidators(field: FieldDefinition): ValidatorFn[] {
        const validators: ValidatorFn[] = [];

        // Add required validator for fields ending with 'a'
        // if (field.name.endsWith('a')) {
        //     validators.push(Validators.required);
        // }

        if (field.constraints?.pattern) {
            this.addPatternValidator(validators, field.constraints.pattern);
        }

        this.addSepSuffixValidator(validators, field);
        this.addLengthValidators(validators, field);
        this.addRequiredValidator(validators, field);
        this.addElementValidators(validators, field);

        return validators;
    }

    private addPatternValidator(validators: ValidatorFn[], pattern: string): void {
        try {
            validators.push(Validators.pattern(new RegExp(pattern)));
        } catch (error) {
            console.error('Invalid regex pattern:', pattern, error);
        }
    }

    private addSepSuffixValidator(validators: ValidatorFn[], field: FieldDefinition): void {
        if (field.constraints?.SepSuffix && field.constraints.elements) {
            try {
                const elementsRegex = field.constraints.elements
                    .map((element) => `(${element.pattern?.toString() ?? element.name ?? ''})`)
                    .join(`\\${field.constraints.SepSuffix}`);
                validators.push(Validators.pattern(new RegExp(elementsRegex)));
            } catch (error) {
                console.error('Invalid elements regex:', field.constraints.elements, error);
            }
        }
    }

    private addLengthValidators(validators: ValidatorFn[], field: FieldDefinition): void {
        if (field.constraints?.minLength) {
            const minLength = Number(field.constraints.minLength);
            if (!isNaN(minLength)) {
                validators.push(Validators.minLength(minLength));
            }
        }
        if (field.constraints?.maxLength) {
            const maxLength = Number(field.constraints.maxLength);
            if (!isNaN(maxLength)) {
                validators.push(Validators.maxLength(maxLength));
            }
        }
    }

    private addRequiredValidator(validators: ValidatorFn[], field: FieldDefinition): void {
        if (field.minOccurs === '1') {
            validators.push(Validators.required);
        }
    }

    private addElementValidators(validators: ValidatorFn[], field: FieldDefinition): void {
        if (field.constraints?.elements?.length) {
            const isParentRequired = field.minOccurs === '1';

            field.constraints.elements.forEach((element) => {
                // Skip validators for HHMM finformat elements
                if (element.finFormat === 'HHMM') {
                    return;
                }

                const elementValidators = this.getElementValidators(element).filter((validator) => {
                    if (!isParentRequired && validator === Validators.required) {
                        return false;
                    }
                    return true;
                });
                validators.push(...elementValidators);
            });
        }
    }

    private getElementValidators(element: FieldElement): ValidatorFn[] {
        const validators: ValidatorFn[] = [];
        if (element.finFormat === 'HHMM') {
            return [];
        }
        if (element.finFormat === 'YYMMDD') {
            return [];
        }
        if (element.minLength) {
            validators.push(Validators.minLength(parseInt(element.minLength)));
        }
        if (element.maxLength) {
            validators.push(Validators.maxLength(parseInt(element.maxLength)));
        }
        if (element.pattern) {
            validators.push(Validators.pattern(element.pattern));
        }

        if (element.minOccurs === '1') {
            validators.push(Validators.required);
        }

        return validators;
    }

    private getSubFieldValidators(fields: FieldDefinition[]): ValidatorFn[] {
        const validators: ValidatorFn[] = [];

        fields.forEach((field) => {
            const subFieldValidators = this.getFieldValidators(field);
            validators.push(...subFieldValidators);

            if (field.fields && Array.isArray(field.fields)) {
                const nestedValidators = this.getSubFieldValidators(field.fields);
                validators.push(...nestedValidators);
            }
        });

        return validators;
    }

    private rebuildForm(): void {
        // Clear existing form controls
        Object.keys(this.bodyForm.controls).forEach((control) => this.bodyForm.removeControl(control));
        // Process sequences
        if (this.sequences) {
            Object.entries(this.sequences).forEach(([sequenceName, sequenceInstances]) => {
                sequenceInstances.forEach((instance) => {
                    if (!instance || !instance.fields) {
                        console.warn(`Invalid sequence instance for ${sequenceName}`);
                        return;
                    }

                    const sequenceGroup = this.fb.group({});

                    // Flatten the fields for this sequence instance
                    const flattenedFields = this.flattenFields(instance.fields);

                    flattenedFields.forEach((field: FieldDefinition) => {
                        if (!field || !field.name) {
                            console.warn('Invalid field definition in sequence');
                            return;
                        }
                        const validators = this.getFieldValidators(field);

                        if (field.sous_description && field.constraints?.elements?.length! > 0) {
                            // Handle split fields
                            const elementGroup = this.fb.group({});

                            // Add required validation to the group if the field is required
                            if (field.minOccurs === '1') {
                                elementGroup.setValidators((group: AbstractControl) => {
                                    if (!(group instanceof FormGroup)) return null;
                                    const hasValue = Object.values(group.controls).some(
                                        (control) => control.value && control.value.toString().trim() !== ''
                                    );
                                    return hasValue ? null : { required: true };
                                });
                            }

                            field.constraints!.elements!.forEach((element) => {
                                if (!element || !element.name) {
                                    console.warn('Invalid element definition in split field');
                                    return;
                                }
                                const elementValidators = this.getElementValidators(element);
                                elementGroup.addControl(element.name, this.fb.control('', elementValidators));
                            });
                            sequenceGroup.addControl(`${field.name}_elements`, elementGroup);
                        } else if (field.fields && field.fields.length > 0) {
                            // Handle fields with subfields
                            sequenceGroup.addControl(field.name, this.fb.control('', validators));

                            // Process potential subfields
                            field.fields.forEach((subfield) => {
                                if (!subfield || !subfield.name) {
                                    console.warn('Invalid subfield definition');
                                    return;
                                }
                                if (subfield.constraints?.elements?.length > 0) {
                                    const subfieldGroup = this.fb.group({});

                                    // Add required validation to the subfield group if it's required
                                    if (subfield.minOccurs === '1') {
                                        subfieldGroup.setValidators((group: AbstractControl) => {
                                            if (!(group instanceof FormGroup)) return null;
                                            const hasValue = Object.values(group.controls).some(
                                                (control) => control.value && control.value.toString().trim() !== ''
                                            );
                                            return hasValue ? null : { required: true };
                                        });
                                    }

                                    subfield.constraints.elements.forEach((element) => {
                                        if (!element || !element.name) {
                                            console.warn('Invalid element definition in subfield');
                                            return;
                                        }
                                        const elementValidators = this.getElementValidators(element);
                                        subfieldGroup.addControl(element.name, this.fb.control('', elementValidators));
                                    });
                                    sequenceGroup.addControl(`${subfield.name}_elements`, subfieldGroup);
                                } else {
                                    sequenceGroup.addControl(subfield.name, this.fb.control('', validators));
                                }
                            });
                        } else {
                            // Handle regular fields
                            sequenceGroup.addControl(field.name, this.fb.control('', validators));
                        }
                    });

                    // Add the sequence group to the form
                    this.bodyForm.addControl(`${sequenceName}_${instance.id}`, sequenceGroup);
                });
            });
        }

        const flattenedFields = this.flattenFields(this.fields);
        // Process regular fields
        flattenedFields.forEach((field: FieldDefinition) => {
            if (!field || !field.name) {
                console.warn('Invalid field definition');
                return;
            }

            const validators = this.getFieldValidators(field);

            if (field.sous_description && field.constraints?.elements) {
                this.handleSplitField(field, validators);
            } else {
                this.handleRegularField(field, validators);
            }
        });
        console.log('bodyForm', this.bodyForm);
        this.messageService.resetBody();
    }
    private handleSplitField(field: FieldDefinition, validators: ValidatorFn[]): void {
        if (!field || !field.name) {
            console.warn('Invalid field definition in handleSplitField');
            return;
        }

        if (!field.sous_description) {
            console.error('Missing sous_description for field:', field);
            return;
        }

        field.splitElements = field.sous_description.split(' - ').map((el) => el.trim());
        if (field.splitElements.length === 1) {
            this.handleRegularField(field, validators);
        }

        const elementGroup = this.fb.group({});

        if (!field.constraints?.elements?.length || !field.splitElements?.length) {
            console.warn('Invalid field definition in handleSplitField');
            return;
        }

        if (field.splitElements.length !== field.constraints.elements.length) {
            console.warn('Invalid field definition in handleSplitField');
            return;
        }
        // Add required validation to the group if the field is required
        if (field.minOccurs === '1') {
            elementGroup.setValidators((group: AbstractControl) => {
                if (!(group instanceof FormGroup)) return null;
                const hasValue = Object.values(group.controls).some(
                    (control) => control.value && control.value.toString().trim() !== ''
                );
                return hasValue ? null : { required: true };
            });
        }
        field.constraints.elements.forEach((element: FieldElement, index: number) => {
            if (!element || !element.name) {
                console.warn('Invalid element definition in handleSplitField');
                return;
            }
            element.name = field.splitElements![index];
            const elementValidators = this.getElementValidators(element);
            elementGroup.addControl(element.name, this.fb.control('', elementValidators));
        });
        this.bodyForm.addControl(field.name, elementGroup);
    }

    private handleRegularField(field: any, validators: ValidatorFn[]): void {
        if (!field || !field.name) {
            console.warn('Invalid field definition in handleRegularField');
            return;
        }

        if (field.fields && field.fields.length > 0) {
            if (field.fields.length === 1) {
                const singleField = field.fields[0];
                if (!singleField || !singleField.name) {
                    console.warn('Invalid single field definition');
                    return;
                }
                const singleFieldValidators = this.getFieldValidators(field);
                if (singleField.constraints?.elements?.length) {
                    const elementGroup = this.fb.group({});
                    singleField.constraints.elements.forEach((element) => {
                        if (!element || !element.name) {
                            console.warn('Invalid element definition in single field');
                            return;
                        }
                        const elementValidators = this.getElementValidators(element);
                        elementGroup.addControl(element.name, this.fb.control('', elementValidators));
                    });
                    this.bodyForm.addControl(`${field.name}_elements`, elementGroup);
                }
                if (singleField.constraints?.elements?.[0].elements?.length) {
                    const mockElement: FieldElement = {
                        name: 'Narrative',
                        minLength: '1',
                        maxLength: '204',
                        pattern: null,
                        finFormat: '6*34x',
                        SepSuffix: '\n',
                        MetaType: 'Text',
                        LogicalType: 'Multiline',
                        Tag: null,
                        minOccurs: '1',
                        maxOccurs: '1',
                    };
                    const elementGroup = this.fb.group({});
                    elementGroup.addControl(
                        mockElement.name,
                        this.fb.control('', this.getElementValidators(mockElement))
                    );
                    this.bodyForm.addControl(`${field.name}_elements`, elementGroup);
                    return;
                }

                this.bodyForm.addControl(field.name, this.fb.control('', singleFieldValidators));
                return;
            } else {
                field.type = 'select';
                this.bodyForm.addControl(field.name, this.fb.control('', validators));
                field.fields.forEach((subfield) => {
                    if (!subfield || !subfield.name) {
                        console.warn('Invalid subfield definition in handleRegularField');
                        return;
                    }
                    if (subfield.elements?.length) {
                        const subfieldGroup = this.fb.group({});
                        subfield.elements.forEach((element) => {
                            if (!element || !element.name) {
                                console.warn('Invalid element definition in subfield');
                                return;
                            }
                            const elementValidators = this.getElementValidators(element);
                            subfieldGroup.addControl(element.name, this.fb.control('', elementValidators));
                        });
                        this.bodyForm.addControl(`${subfield.name}_elements`, subfieldGroup);
                    }
                });
                return;
            }
        }
        if (field.constraints?.elements?.length! > 0) {
            const elementGroup = this.fb.group({});
            field.constraints!.elements!.forEach((element) => {
                if (!element || !element.name) {
                    console.warn('Invalid element definition in field constraints');
                    return;
                }
                const elementValidators = this.getElementValidators(element);
                elementGroup.addControl(element.name, this.fb.control('', elementValidators));
            });

            this.bodyForm.addControl(`${field.name}_elements`, elementGroup);
            this.bodyForm.addControl(field.name, this.fb.control('', validators));
            return;
        }
        if (!field.fields || field.fields.length === 0) {
            this.bodyForm.addControl(field.name, this.fb.control('', validators));
            return;
        }
    }

    public getInputType(element: FieldElement): string {
        if (element.finFormat === '4!a2!a2!c[3!c]') {
            return 'bic';
        }

        if (element.finFormat === '4*35x') {
            return 'textarea';
        }
        if (element.finFormat === '35x' || element.finFormat === '16x') {
            return 'textarea';
        }

        if (element.name === 'Location') {
            return 'textarea';
        }

        if (element.elements?.length) {
            return 'multiline-textarea';
        }

        return 'text';
    }

    onSplitFieldChange(fieldName: string): void {
        const group = this.bodyForm.get(fieldName) as FormGroup;
        if (!group) return;

        const values = Object.entries(group.value)
            .map(([key, value]) => {
                const baseFieldName = fieldName.replace('_elements', '');
                const field = this.fields.find((f) => f.name === baseFieldName);
                const element = field?.constraints?.elements?.find((e) => e.name === key);

                if (!value) {
                    return null;
                }

                if (element?.finFormat === 'HHMM' && typeof value === 'string') {
                    return value.replace(':', '');
                } else if (element?.finFormat === 'YYMMDD') {
                    const dateValue = value instanceof Date ? value : new Date(value?.toString() ?? '');

                    if (isNaN(dateValue.getTime())) {
                        console.error('Invalid date value:', value);
                        return null;
                    }

                    const year = dateValue.getFullYear().toString().slice(-2);
                    const month = (dateValue.getMonth() + 1).toString().padStart(2, '0');
                    const day = dateValue.getDate().toString().padStart(2, '0');
                    return `${year}${month}${day}`;
                }
                return value;
            })
            .filter((value): value is string => value !== null && value !== undefined && value !== '');

        const baseFieldName = fieldName.replace('_elements', '');
        const field = this.fields
            .find((f) => f.fields?.find((subfield) => subfield.name === baseFieldName))
            ?.fields?.find((subfield) => subfield.name === baseFieldName);

        let separator = field?.constraints?.SepSuffix ?? '';

        const combinedValue = values.map((v) => v?.toString() ?? '').join(separator);

        const mainFieldName = fieldName.replace('_elements', '');

        this.messageService.updateBody({
            [mainFieldName]: combinedValue,
        });

        this.messageService.getCurrentFormValues().subscribe((formValues) => {
            this.prepareAndUpdatePrintableMessage(formValues);
        });
    }

    onFieldChange(fieldName: string): void {
        const value = this.bodyForm.get(fieldName)?.value;
        const field = this.fields.find((f) => f.name === fieldName);

        if (!value || !field) return;

        const updateValue = (val: unknown) => {
            this.messageService.updateBody({
                [fieldName]: val,
            });
        };

        if (field.type === 'select' || (value !== null && value !== undefined && value !== '')) {
            updateValue(value);
        }

        this.messageService.getCurrentFormValues().subscribe((formValues) => {
            this.prepareAndUpdatePrintableMessage(formValues);
        });
    }

    public onFieldSelect(field: FieldDefinition, selectedValue: string): void {
        const selectedSubfield = field.fields?.find((subfield) => subfield.name === selectedValue);

        this.cleanupPreviousSelection(field);

        if (!selectedSubfield || selectedValue === '') {
            if (this.bodyForm.contains(field.name) && field.fields?.length! > 1) {
                this.bodyForm.removeControl(field.name);
            }
            // Clear the field value when None is selected
            this.messageService.updateBody({
                [field.name]: null,
            });

            this.messageService.getCurrentFormValues().subscribe((formValues) => {
                this.prepareAndUpdatePrintableMessage(formValues);
            });
            return;
        }

        this.bodyForm.patchValue({
            [field.name]: selectedValue,
        });

        this.messageService.updateBody({
            [field.name]: selectedValue,
        });

        if (selectedSubfield.constraints?.elements?.length) {
            const elementGroup = this.fb.group({});

            selectedSubfield.constraints.elements.forEach((element) => {
                const elementValidators = this.getElementValidators(element);
                elementGroup.addControl(element.name, this.fb.control('', elementValidators));
            });

            const elementsKey = `${selectedValue}_elements`;
            this.bodyForm.addControl(elementsKey, elementGroup);

            // Subscribe to changes on the element group
            elementGroup.valueChanges.subscribe((values) => {
                // Update raw form values in the message service
                this.messageService.setRawFormValues({
                    ...this.messageService.getCurrentMessage().rawFormValues,
                    bodyForm: {
                        ...this.bodyForm.value,
                        [elementsKey]: values,
                    },
                });

                // Format the element values and combine them with the appropriate separator
                const formattedValues = this.formatElementValues(values, selectedSubfield.constraints!.elements!);

                let separator = this.getProperSeparator(selectedSubfield.constraints?.SepSuffix);
                const combinedValue = formattedValues.join(separator);

                // Update the body with the selected option and combined value
                this.messageService.updateBody({
                    [field.name]: selectedValue,
                    [selectedValue]: combinedValue,
                });

                // Update printable message
                this.messageService.getCurrentFormValues().subscribe((formValues) => {
                    this.prepareAndUpdatePrintableMessage(formValues);
                });
            });
        }

        // Trigger changes for form values to update the printable message
        this.messageService.getCurrentFormValues().subscribe((formValues) => {
            this.prepareAndUpdatePrintableMessage(formValues);
        });

        this.cdr.detectChanges();
    }

    private cleanupPreviousSelection(field: FieldDefinition): void {
        field.fields?.forEach((subfield) => {
            const elementsKey = `${subfield.name}_elements`;
            if (this.bodyForm.contains(elementsKey)) {
                this.bodyForm.removeControl(elementsKey);
                this.messageService.updateBody({
                    [subfield.name]: null,
                });
            }
        });
    }

    private formatElementValues(values: Record<string, unknown>, elements: FieldElement[]): string[] {
        return Object.entries(values)
            .map(([key, value]) => {
                if (!value) return null;

                const element = elements.find((e) => e.name === key);
                if (!element) return String(value);

                if (element.finFormat === 'HHMM' && typeof value === 'string') {
                    return value.replace(':', '');
                } else if (element.finFormat === 'YYMMDD' && value) {
                    const dateValue = value instanceof Date ? value : new Date(typeof value === 'string' ? value : '');
                    if (isNaN(dateValue.getTime())) return null;

                    const year = dateValue.getFullYear().toString().slice(-2);
                    const month = (dateValue.getMonth() + 1).toString().padStart(2, '0');
                    const day = dateValue.getDate().toString().padStart(2, '0');
                    return `${year}${month}${day}`;
                }
                return String(value);
            })
            .filter((value): value is string => value !== null);
    }

    private getProperSeparator(sepSuffix: string | null | undefined): string {
        if (!sepSuffix) return '';

        if (sepSuffix === '\\r\\n' || sepSuffix === '\r\n') {
            return '\n';
        }

        return sepSuffix;
    }

    private initializeForm() {
        // Initialize form based on message type
        // This is a placeholder - implement actual form initialization logic
        this.bodyForm = this.fb.group({
            field1: [''],
            field2: [''],
            field3: [''],
            field4: [''],
            field5: [''],
        });
    }

    // Helper method to safely get form control
    getFormControl(fieldPath: string): AbstractControl | null {
        return this.bodyForm.get(fieldPath);
    }

    // Helper method to check form control errors
    hasError(fieldPath: string, errorType: string): boolean {
        const control = this.getFormControl(fieldPath);
        return control ? control.hasError(errorType) : false;
    }

    private prepareAndUpdatePrintableMessage(formValues: any): void {
        const printableMessage: PrintableMessage = {
            instance: {
                pde: formValues.header?.userPde ?? '',
                priority: formValues.header?.priority ?? 'Normal',
            },
            header: {
                category: formValues.header?.category ?? '',
                type: formValues.header?.messageType ?? '',
                sender: formValues.header?.sender ?? '',
                receiver: formValues.header?.receiver ?? '',
                uetr: formValues.header?.uetr ?? '',
                finOption: formValues.header?.finOption ?? '',
                deliveryOption: formValues.header?.deliveryOption ?? '',
                mur: formValues.header?.mur ?? '',
            },
            body: [],
        };
        if (formValues.body) {
            const processedFields = new Set<string>();
            const hasSequences = Object.keys(formValues.rawFormValues.bodyForm).some(
                (key) => key.includes('_') && !key.endsWith('_elements')
            );

            if (hasSequences) {
                // Handle message with sequences
                this.processSequencedMessage(formValues.rawFormValues.bodyForm, printableMessage, processedFields);
            } else {
                // Handle regular message (existing logic)
                this.processRegularMessage(formValues.rawFormValues.bodyForm, printableMessage, processedFields);
            }
        }

        this.messageService.updatePrintableMessage(printableMessage);
    }

    private processRegularMessage(
        bodyForm: any,
        printableMessage: PrintableMessage,
        processedFields: Set<string>
    ): void {
        Object.entries(bodyForm).forEach(([key, value]) => {
            if (processedFields.has(key.replace('_elements', ''))) {
                return;
            }
            const baseFieldName = key.replace('_elements', '');
            const field = this.fields.find((f) => f.name === baseFieldName);

            if (!field) return;

            if (field.fields && field.fields.length > 1) {
                const selectedOption = bodyForm[baseFieldName];
                if (selectedOption) {
                    const elementValues = bodyForm[`${selectedOption}_elements`];
                    if (elementValues && this.hasNonEmptyValues(elementValues)) {
                        printableMessage.body.push({
                            fieldTag: selectedOption.substring(1),
                            description: field.description ?? baseFieldName,
                            value: elementValues,
                        });
                    }
                }
                processedFields.add(baseFieldName);
            } else if (key.endsWith('_elements')) {
                const mainFieldValue = bodyForm[baseFieldName];
                if (this.hasNonEmptyValues(value)) {
                    printableMessage.body.push({
                        fieldTag: baseFieldName.substring(1),
                        description: field.description ?? baseFieldName,
                        value: value,
                    });
                }
                processedFields.add(baseFieldName);
            } else if (!key.endsWith('_elements')) {
                if (typeof value === 'object' && value !== null) {
                    const elementValues: Record<string, any> = {};
                    Object.entries(value as object).forEach(([elemKey, elemValue]) => {
                        if (elemValue !== null && elemValue !== undefined && elemValue !== '') {
                            elementValues[elemKey] = elemValue;
                        }
                    });

                    if (Object.keys(elementValues).length > 0) {
                        printableMessage.body.push({
                            fieldTag: key.substring(1),
                            description: field.description ?? key,
                            value: elementValues,
                        });
                    }
                } else if (value) {
                    printableMessage.body.push({
                        fieldTag: key.substring(1),
                        description: field.description ?? key,
                        value: value,
                    });
                }
                processedFields.add(key);
            }
        });
    }

    private processSequencedMessage(
        bodyForm: any,
        printableMessage: PrintableMessage,
        processedFields: Set<string>
    ): void {
        // Group fields by sequence
        const sequenceGroups: { [key: string]: { [key: string]: any } } = {};

        // First, organize fields by sequence
        Object.entries(bodyForm).forEach(([key, value]) => {
            if (key.includes('_') && !key.endsWith('_elements')) {
                const [sequenceName, sequenceId] = key.split('_');
                if (!sequenceGroups[sequenceName]) {
                    sequenceGroups[sequenceName] = {};
                }
                sequenceGroups[sequenceName][sequenceId] = value;
            }
        });

        // Process each sequence group
        Object.entries(sequenceGroups).forEach(([sequenceName, sequences]) => {
            // Get the sequence definition from this.sequences
            const sequenceDefinition = this.sequences[sequenceName]?.[0];
            if (!sequenceDefinition) return;

            // Process each sequence instance
            Object.entries(sequences).forEach(([sequenceId, fields]) => {
                // Process the fields in this sequence instance using the same logic as processRegularMessage
                Object.entries(fields as Record<string, any>).forEach(([key, value]) => {
                    if (processedFields.has(key.replace('_elements', ''))) {
                        return;
                    }

                    const baseFieldName = key.replace('_elements', '');
                    // Find the field in the sequence definition instead of this.fields
                    const field = sequenceDefinition.fields.find((f: FieldDefinition) => f.name === baseFieldName);
                    if (!field) return;

                    if (field.fields && field.fields.length > 1) {
                        const selectedOption = fields[baseFieldName];
                        if (selectedOption) {
                            const elementValues = fields[`${selectedOption}_elements`];
                            if (elementValues && this.hasNonEmptyValues(elementValues)) {
                                printableMessage.body.push({
                                    fieldTag: selectedOption.substring(1),
                                    description: field.description ?? baseFieldName,
                                    value: elementValues,
                                });
                            }
                        }
                        processedFields.add(baseFieldName);
                    } else if (key.endsWith('_elements')) {
                        const mainFieldValue = fields[baseFieldName];
                        if (this.hasNonEmptyValues(value)) {
                            printableMessage.body.push({
                                fieldTag: baseFieldName.substring(1),
                                description: field.description ?? baseFieldName,
                                value: value,
                            });
                        }
                        processedFields.add(baseFieldName);
                    } else if (!key.endsWith('_elements')) {
                        if (typeof value === 'object' && value !== null) {
                            const elementValues: Record<string, any> = {};
                            Object.entries(value as object).forEach(([elemKey, elemValue]) => {
                                if (elemValue !== null && elemValue !== undefined && elemValue !== '') {
                                    elementValues[elemKey] = elemValue;
                                }
                            });

                            if (Object.keys(elementValues).length > 0) {
                                printableMessage.body.push({
                                    fieldTag: key.substring(1),
                                    description: field.description ?? key,
                                    value: elementValues,
                                });
                            }
                        } else if (value) {
                            printableMessage.body.push({
                                fieldTag: key.substring(1),
                                description: field.description ?? key,
                                value: value,
                            });
                        }
                        processedFields.add(key);
                    }
                });
            });
        });
    }

    private hasNonEmptyValues(obj: any): boolean {
        if (!obj || typeof obj !== 'object') return false;

        return Object.values(obj).some((value) => {
            if (typeof value === 'string') {
                return value.trim() !== '';
            }
            if (typeof value === 'object' && value !== null) {
                return this.hasNonEmptyValues(value);
            }
            return value !== null && value !== undefined && value !== '';
        });
    }

    openBicSearchModal(elementName: string, fieldName: string): void {
        const dialogRef = this.dialog.open(BicSearchModalComponent, {
            width: '800px',
        });
        dialogRef.componentInstance.bicSelected.subscribe((bic) => {
            // First try with _elements suffix
            let formGroup = this.bodyForm.get(fieldName + '_elements');
            // If not found, try without _elements suffix
            if (!formGroup) {
                formGroup = this.bodyForm.get(fieldName);
            }

            if (formGroup) {
                formGroup.patchValue({ [elementName]: bic.bic });
                this.onSplitFieldChange(fieldName);
            }

            this.cdr.detectChanges();
            dialogRef.close();
        });
    }
}
