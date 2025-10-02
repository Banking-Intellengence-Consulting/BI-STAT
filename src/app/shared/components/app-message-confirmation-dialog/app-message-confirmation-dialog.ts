import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

@Component({
    selector: 'app-message-confirmation-dialog',
    template: `
        <div class="dialog-container">
            <h2 mat-dialog-title>
                <mat-icon [color]="data.hasErrors ? 'warn' : 'primary'">
                    {{ data.hasErrors ? 'error' : 'warning' }}
                </mat-icon>
                {{ data.hasErrors ? 'Validation Errors' : 'Confirm Submission' }}
            </h2>

            <mat-dialog-content class="dialog-content">
                <div *ngIf="data.hasErrors" class="validation-sections">
                    <!-- Header Validation Section -->
                    <mat-expansion-panel *ngIf="data.headerValidationIssues?.length > 0" expanded="true">
                        <mat-expansion-panel-header>
                            <mat-panel-title>
                                <mat-icon color="warn">error</mat-icon>
                                Header Validation Issues
                            </mat-panel-title>
                        </mat-expansion-panel-header>
                        <ul class="validation-list">
                            <li
                                *ngFor="let issue of data.headerValidationIssues"
                                (click)="navigateToStep('header')"
                                class="clickable"
                            >
                                <div class="error-content">
                                    <mat-icon color="warn" class="error-icon">error</mat-icon>
                                    <div class="error-details">
                                        <strong>{{ issue.field }}:</strong>
                                        <span class="error-message">{{ issue.message }}</span>
                                    </div>
                                </div>
                            </li>
                        </ul>
                    </mat-expansion-panel>

                    <!-- Body Validation Section -->
                    <mat-expansion-panel *ngIf="data.bodyValidationIssues?.length > 0" expanded="true">
                        <mat-expansion-panel-header>
                            <mat-panel-title>
                                <mat-icon color="warn">error</mat-icon>
                                Body Validation Issues
                            </mat-panel-title>
                        </mat-expansion-panel-header>
                        <ul class="validation-list">
                            <li
                                *ngFor="let issue of data.bodyValidationIssues"
                                (click)="navigateToStep('body')"
                                class="clickable"
                            >
                                <div class="error-content">
                                    <mat-icon color="warn" class="error-icon">error</mat-icon>
                                    <div class="error-details">
                                        <strong>{{ issue.field }}:</strong>
                                        <span class="error-message">{{ issue.message }}</span>
                                    </div>
                                </div>
                            </li>
                        </ul>
                    </mat-expansion-panel>

                    <!-- Network Validation Section -->
                    <mat-expansion-panel *ngIf="data.networkValidationIssues?.length > 0" expanded="true">
                        <mat-expansion-panel-header>
                            <mat-panel-title>
                                <mat-icon color="warn">error</mat-icon>
                                Network Validation Issues
                            </mat-panel-title>
                        </mat-expansion-panel-header>
                        <ul class="validation-list">
                            <li
                                *ngFor="let issue of data.networkValidationIssues"
                                (click)="navigateToStep('body')"
                                class="clickable"
                            >
                                <div class="error-content">
                                    <mat-icon color="warn" class="error-icon">error</mat-icon>
                                    <div class="error-details">
                                        <strong>{{ issue.field }}:</strong>
                                        <span class="error-message">{{ issue.message }}</span>
                                    </div>
                                </div>
                            </li>
                        </ul>
                    </mat-expansion-panel>

                    <!-- Form Validation Section -->
                    <mat-expansion-panel *ngIf="data.formValidationIssues?.length > 0" expanded="true">
                        <mat-expansion-panel-header>
                            <mat-panel-title>
                                <mat-icon color="warn">error</mat-icon>
                                Form Validation Issues
                            </mat-panel-title>
                        </mat-expansion-panel-header>
                        <ul class="validation-list">
                            <li
                                *ngFor="let issue of data.formValidationIssues"
                                (click)="navigateToStep('body')"
                                class="clickable"
                            >
                                <div class="error-content">
                                    <mat-icon color="warn" class="error-icon">error</mat-icon>
                                    <div class="error-details">
                                        <strong>{{ issue.fieldDescription }} ({{ issue.fieldName }}):</strong>
                                        <span class="error-message">{{ getFormattedErrorMessage(issue) }}</span>
                                    </div>
                                </div>
                            </li>
                        </ul>
                    </mat-expansion-panel>
                </div>

                <div *ngIf="!data.hasErrors" class="confirmation-section">
                    <p>Are you sure you want to submit this message?</p>
                    <mat-form-field appearance="outline" class="queue-select">
                        <mat-label>Select Queue</mat-label>
                        <mat-select [(ngModel)]="selectedQueue">
                            <mat-option value="MODIFICATION_QUEUE">
                                <mat-icon>edit</mat-icon>
                                Modification Queue
                            </mat-option>
                            <mat-option value="APPROVAL_QUEUE">
                                <mat-icon>check_circle</mat-icon>
                                Approval Queue
                            </mat-option>
                        </mat-select>
                        <mat-hint>Select the queue to dispose the message</mat-hint>
                    </mat-form-field>
                </div>
            </mat-dialog-content>

            <mat-dialog-actions align="end" class="dialog-actions">
                <button mat-button (click)="onReset()" color="warn" class="action-button">
                    <mat-icon>refresh</mat-icon>
                    Reset Form
                </button>
                <button mat-button (click)="onCancel()" class="action-button">
                    <mat-icon>close</mat-icon>
                    Cancel
                </button>
                <button
                    mat-raised-button
                    color="primary"
                    (click)="onConfirm()"
                    [disabled]="data.hasErrors || !selectedQueue"
                    class="action-button"
                >
                    <mat-icon>check</mat-icon>
                    Confirm
                </button>
                <button
                    mat-raised-button
                    color="accent"
                    (click)="onDispose(selectedQueue)"
                    [disabled]="data.hasErrors || !selectedQueue"
                    class="action-button"
                >
                    <mat-icon>send</mat-icon>
                    Dispose to {{ selectedQueue === 'MODIFICATION_QUEUE' ? 'Modification' : 'Approval' }} Queue
                </button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [
        `
            .dialog-container {
                display: flex;
                flex-direction: column;
                max-height: 80vh;
            }

            .dialog-content {
                overflow-y: auto;
                padding: 20px;
                max-height: calc(80vh - 120px);
            }

            .validation-sections {
                display: flex;
                flex-direction: column;
                gap: 16px;
            }

            .validation-list {
                list-style: none;
                padding: 0;
                margin: 0;
            }

            .validation-list li {
                padding: 12px;
                border-bottom: 1px solid #eee;
                transition: background-color 0.2s;
            }

            .validation-list li:last-child {
                border-bottom: none;
            }

            .clickable {
                cursor: pointer;
            }

            .clickable:hover {
                background-color: #f5f5f5;
            }

            .error-content {
                display: flex;
                align-items: flex-start;
                gap: 12px;
            }

            .error-icon {
                margin-top: 2px;
            }

            .error-details {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }

            .error-message {
                color: #d32f2f;
                font-size: 0.9rem;
            }

            .confirmation-section {
                padding: 20px 0;
            }

            .queue-select {
                width: 100%;
                margin-top: 16px;
            }

            .dialog-actions {
                padding: 16px;
                border-top: 1px solid #eee;
                background: #fafafa;
            }

            .action-button {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            mat-expansion-panel {
                margin-bottom: 8px;
            }

            mat-expansion-panel-header {
                background-color: #fafafa;
            }

            mat-panel-title {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .mat-mdc-dialog-title {
                display: flex;
                align-items: center;
                gap: 8px;
                margin: 0;
                padding: 16px;
                background: #fafafa;
                border-bottom: 1px solid #eee;
            }
        `,
    ],
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatSelectModule,
        FormsModule,
        MatExpansionModule,
        MatDividerModule,
    ],
})
export class MessageConfirmationDialogComponent {
    selectedQueue: string = 'MODIFICATION_QUEUE';

    constructor(
        public dialogRef: MatDialogRef<MessageConfirmationDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: {
            hasErrors: boolean;
            validationIssues: any[];
            headerValidationIssues: any[];
            bodyValidationIssues: any[];
            networkValidationIssues: any[];
            formValidationIssues: any[];
        }
    ) {}

    getFormattedErrorMessage(issue: any): string {
        const errors = issue.errors;
        if (!errors) return 'Invalid field';

        const errorMessages: string[] = [];

        if (errors.required) {
            errorMessages.push('This field is required');
        }

        if (errors.maxlength) {
            errorMessages.push(
                `Maximum length is ${errors.maxlength.requiredLength} characters (current: ${errors.maxlength.actualLength})`
            );
        }

        if (errors.minlength) {
            errorMessages.push(
                `Minimum length is ${errors.minlength.requiredLength} characters (current: ${errors.minlength.actualLength})`
            );
        }

        if (errors.pattern) {
            errorMessages.push('Invalid format');
        }

        if (errors.format) {
            errorMessages.push(errors.format.message || 'Invalid format');
        }

        return errorMessages.join('. ');
    }

    navigateToStep(step: 'header' | 'body'): void {
        this.dialogRef.close({ navigateTo: step });
    }

    onConfirm(): void {
        if (!this.selectedQueue) {
            return;
        }
        this.dialogRef.close({ confirmed: true, queue: this.selectedQueue });
    }

    onCancel(): void {
        this.dialogRef.close({ confirmed: false });
    }

    onReset(): void {
        this.dialogRef.close({ reset: true });
    }

    onDispose(queue: string): void {
        if (!queue) {
            return;
        }
        this.dialogRef.close({ dispose: true, queue });
    }
}
