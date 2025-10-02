import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, type OnDestroy, type OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { SwiftMessage } from 'app/shared/models/swift-message.model';
import { FormValidationError, MessageService } from 'app/shared/services/message.service';
import { Subscription } from 'rxjs';
import { NetworkValidationIssue, validateMT103NetworkRules } from '../../../shared/validation/mt103-network-validation';
import { ValidationPopupDialogComponent } from '../validation-popup-dialog/validation-popup-dialog.component';
interface ValidationIssue {
    type: 'error' | 'warning';
    field: string;
    message: string;
}

interface ValidationResult {
    status: 'success' | 'warning' | 'error';
    issues: ValidationIssue[];
}

@Component({
    selector: 'app-message-validation',
    templateUrl: './message-validation.component.html',
    styleUrls: ['./message-validation.component.scss'],
    standalone: true,
    imports: [CommonModule, MatCardModule, MatIconModule, MatListModule, MatButtonModule],
})
export class MessageValidationComponent implements OnInit, OnDestroy {
    message: SwiftMessage | null = null;
    validationResults: ValidationResult = {
        status: 'error',
        issues: [],
    };
    formValidationErrors: FormValidationError[] = [];
    private readonly subscription: Subscription = new Subscription();
    headerValidationIssues: ValidationIssue[] = [];
    bodyValidationIssues: ValidationIssue[] = [];
    networkValidationIssues: NetworkValidationIssue[] = [];
    private previousNetworkIssues: NetworkValidationIssue[] = [];

    constructor(
        private readonly messageService: MessageService,
        private readonly dialog: MatDialog,
        private readonly cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        this.subscription.add(
            this.messageService.currentMessage$.subscribe((message) => {
                this.message = message;
                this.cdr.detectChanges();
            })
        );

        // Subscribe to form validation errors
        this.subscription.add(
            this.messageService.formValidationErrors$.subscribe((errors) => {
                this.formValidationErrors = errors;
                this.validateMessage();
            })
        );
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    private showValidationPopup(issue: NetworkValidationIssue): void {
        this.dialog.open(ValidationPopupDialogComponent, {
            data: {
                status: issue.type,
                field: issue.field,
                message: issue.message,
                rule: issue.rule,
            },
            position: { top: '20px' },
            autoFocus: false,
            width: '500px',
        });
    }

    validateMessage(): void {
        if (!this.message) return;

        this.headerValidationIssues = this.validateHeader(this.message);
        this.networkValidationIssues = [];

        // Network validation for MT103
        if (this.message.header.messageType === 'MT103') {
            const newNetworkIssues = validateMT103NetworkRules(
                this.message.rawFormValues.bodyForm,
                this.message.header
            );

            // Find new issues that weren't present in the previous validation
            const newIssues = newNetworkIssues.filter(
                (newIssue) =>
                    !this.previousNetworkIssues.some(
                        (prevIssue) =>
                            prevIssue.field === newIssue.field &&
                            prevIssue.rule === newIssue.rule &&
                            prevIssue.message === newIssue.message
                    )
            );

            // Show popup for each new issue
            newIssues.forEach((issue) => {
                this.showValidationPopup(issue);
            });

            this.networkValidationIssues = newNetworkIssues;
            this.previousNetworkIssues = [...newNetworkIssues];
        }

        // Combine all issues for display
        const issues: ValidationIssue[] = [
            ...this.headerValidationIssues,
            ...this.networkValidationIssues.map((issue) => ({
                type: issue.type,
                field: issue.field,
                message: `[${issue.rule}] ${issue.message}`,
            })),
        ];

        // Add form validation errors to the issues list
        this.formValidationErrors.forEach((error) => {
            const fieldName = this.extractFieldName(error.fieldName);
            const fieldDescription = error.fieldDescription ?? fieldName;
            Object.entries(error.errors).forEach(([errorType, errorValue]) => {
                let errorMessage = '';
                switch (errorType) {
                    case 'required':
                        errorMessage = `${fieldDescription} is required`;
                        break;
                    case 'minlength':
                        errorMessage = `${fieldDescription} must be at least ${errorValue.requiredLength} characters`;
                        break;
                    case 'maxlength':
                        errorMessage = `${fieldDescription} must not exceed ${errorValue.requiredLength} characters`;
                        break;
                    case 'pattern':
                        errorMessage = `${fieldDescription} has an invalid format`;
                        break;
                    case 'format':
                        errorMessage = `${fieldDescription}: ${errorValue.message ?? 'Invalid format'}`;
                        break;
                    default:
                        errorMessage = `${fieldDescription} has an error: ${errorType}`;
                }
                issues.push({
                    type: 'error',
                    field: fieldName,
                    message: errorMessage,
                });
            });
        });

        // Determine overall status
        let status: 'success' | 'warning' | 'error' = 'success';
        if (issues.some((issue) => issue.type === 'error')) {
            status = 'error';
        } else if (issues.some((issue) => issue.type === 'warning')) {
            status = 'warning';
        }

        this.validationResults = { status, issues };
    }

    private extractFieldName(fullFieldName: string): string {
        // Check if it's a sequence field
        if (fullFieldName.includes('Seq') && fullFieldName.includes('_')) {
            // Extract just the field name after the last dot
            const parts = fullFieldName.split('.');
            return parts[parts.length - 1].replace('F', '');
        }
        // For regular fields, remove 'F' prefix
        return fullFieldName.replace('F', '');
    }

    validateHeader(message: SwiftMessage): ValidationIssue[] {
        const issues: ValidationIssue[] = [];
        if (!message.header.sender) {
            issues.push({
                type: 'error',
                field: 'Sender BIC',
                message: 'Sender BIC is required',
            });
        } else if (message.header.sender.length !== 8 && message.header.sender.length !== 11) {
            issues.push({
                type: 'error',
                field: 'Sender BIC',
                message: 'Sender BIC must be 8 or 11 characters long',
            });
        }
        if (!message.header.receiver) {
            issues.push({
                type: 'error',
                field: 'Receiver BIC',
                message: 'Receiver BIC is required',
            });
        } else if (message.header.receiver.length !== 8 && message.header.receiver.length !== 11) {
            issues.push({
                type: 'error',
                field: 'Receiver BIC',
                message: 'Receiver BIC must be 8 or 11 characters long',
            });
        }
        if (!message.header.messageType) {
            issues.push({
                type: 'error',
                field: 'Message Type',
                message: 'Message Type is required',
            });
        }
        if (!message.header.uetr) {
            issues.push({
                type: 'warning',
                field: 'UETR',
                message: 'UETR is recommended',
            });
        }
        return issues;
    }

    updateStatus(): void {
        if (this.validationResults.status === 'success') {
            this.messageService.updateStatus('ready');
        } else if (this.validationResults.status === 'warning') {
            this.messageService.updateStatus('validated');
        } else {
            this.messageService.updateStatus('draft');
        }
    }

    getStatusMessage(status: string): string {
        switch (status) {
            case 'success':
                return 'All validations passed successfully. You can proceed with the message.';
            case 'warning':
                return 'Some warnings were found. Please review them before proceeding.';
            case 'error':
                return 'There are errors that need to be fixed before proceeding.';
            default:
                return 'Validation status unknown.';
        }
    }

    getUniqueSequences(errors: FormValidationError[]): string[] {
        const sequences = new Set<string>();
        errors.forEach((error) => {
            if (error.fieldName.includes('Seq')) {
                const seqName = error.fieldName.split('_')[0];
                sequences.add(seqName);
            }
        });
        return Array.from(sequences);
    }

    hasSequenceErrors(errors: FormValidationError[]): boolean {
        return errors.some((error) => error.fieldName.includes('Seq'));
    }

    hasRegularFieldErrors(errors: FormValidationError[]): boolean {
        return errors.some((error) => !error.fieldName.includes('Seq'));
    }

    getRegularFieldErrors(errors: FormValidationError[]): FormValidationError[] {
        return errors.filter((error) => !error.fieldName.includes('Seq'));
    }
}
