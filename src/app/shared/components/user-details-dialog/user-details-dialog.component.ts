import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

export interface UserDetailsDialogData {
    title: string;
    message: string;
    icon: {
        show: boolean;
        name: string;
        color: string;
    };
    actions: {
        confirm: {
            show: boolean;
            label: string;
            color: string;
        };
        cancel: {
            show: boolean;
            label: string;
        };
    };
    dismissible: boolean;
}

@Component({
    selector: 'user-details-dialog',
    templateUrl: './user-details-dialog.component.html',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule],
    styles: [
        `
            :host {
                display: block;
            }
            mat-dialog-content {
                max-height: 70vh;
                padding: 24px;
            }
            mat-dialog-actions {
                padding: 16px 24px;
                margin: 0;
                border-top: 1px solid rgba(0, 0, 0, 0.12);
            }
        `,
    ],
})
export class UserDetailsDialogComponent {
    constructor(
        public dialogRef: MatDialogRef<UserDetailsDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: UserDetailsDialogData
    ) {
        this.dialogRef.updateSize('600px', 'auto');
    }

    onConfirm(): void {
        this.dialogRef.close(true);
    }

    onCancel(): void {
        this.dialogRef.close(false);
    }
}
