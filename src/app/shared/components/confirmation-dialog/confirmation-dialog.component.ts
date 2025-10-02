import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmationDialogData {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    icon?: {
        name: string;
        color: 'primary' | 'accent' | 'warn';
    };
}

@Component({
    selector: 'app-confirmation-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
    template: `
        <h2 mat-dialog-title>{{ data.title }}</h2>
        <mat-dialog-content>
            <div class="flex items-center gap-4">
                <mat-icon
                    *ngIf="data.icon"
                    [svgIcon]="data.icon.name"
                    [color]="data.icon.color"
                    class="icon-size-10"
                ></mat-icon>
                <p>{{ data.message }}</p>
            </div>
        </mat-dialog-content>
        <mat-dialog-actions align="end">
            <button mat-button [mat-dialog-close]="false">
                {{ data.cancelText || 'Cancel' }}
            </button>
            <button
                mat-raised-button
                [color]="data.icon?.color || 'primary'"
                [mat-dialog-close]="true"
            >
                {{ data.confirmText || 'Confirm' }}
            </button>
        </mat-dialog-actions>
    `,
    styles: [
        `
            mat-dialog-content {
                padding: 20px;
            }
            mat-dialog-actions {
                padding: 8px 24px;
                margin-bottom: 0;
            }
            .icon-size-10 {
                width: 40px;
                height: 40px;
                font-size: 40px;
            }
        `,
    ],
})
export class ConfirmationDialogComponent {
    constructor(
        public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: ConfirmationDialogData
    ) {
        console.log(data);
    }
}
