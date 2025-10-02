import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';

export interface MessagePrintingDialogData {
    message: any;
    title?: string;
    showPrintButton?: boolean;
}

@Component({
    selector: 'app-message-printing-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule],
    template: `
        <h2 mat-dialog-title>{{ data.title || 'Message Details' }}</h2>
        <mat-dialog-content>
            <div class="message-content">
                <pre>{{ data.message.message }}</pre>
            </div>
        </mat-dialog-content>
        <mat-dialog-actions align="end">
            <button mat-button (click)="onClose()">Close</button>
            <button
                *ngIf="data.showPrintButton"
                mat-raised-button
                color="primary"
                (click)="onPrint()"
            >
                <mat-icon>print</mat-icon>
                Print
            </button>
        </mat-dialog-actions>
    `,
    styles: [
        `
            mat-dialog-content {
                padding: 20px;
                max-height: 70vh;
                overflow-y: auto;
            }
            .message-content {
                background-color: #f5f5f5;
                padding: 15px;
                border-radius: 4px;
                white-space: pre-wrap;
                font-family: monospace;
            }
            mat-dialog-actions {
                padding: 8px 24px;
                margin-bottom: 0;
            }
        `,
    ],
})
export class MessagePrintingDialogComponent {
    constructor(
        public dialogRef: MatDialogRef<MessagePrintingDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: MessagePrintingDialogData
    ) {}

    onPrint(): void {
        window.print();
    }

    onClose(): void {
        this.dialogRef.close();
    }
}
