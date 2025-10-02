import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface ValidationPopupData {
  status: 'error' | 'warning';
  field: string;
  message: string;
  rule: string;
}

@Component({
  selector: 'app-validation-popup-dialog',
  templateUrl: './validation-popup-dialog.component.html',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  styles: [
    `
      .popup-dialog {
        padding: 24px;
        max-width: 500px;
      }

      h2 {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0 0 20px 0;
        color: #333;
        font-size: 1.4rem;
      }

      h2 mat-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
      }

      .error {
        color: #c62828;
      }

      .warning {
        color: #ef6c00;
      }

      .dialog-content {
        margin-bottom: 24px;
      }

      .issue-details {
        background-color: #f8f9fa;
        border-radius: 8px;
        padding: 16px;
      }

      .field-info,
      .rule-info {
        margin-bottom: 12px;
      }

      .label {
        color: #666;
        font-weight: 500;
        margin-right: 8px;
      }

      .value {
        color: #333;
        font-weight: 500;
      }

      .message {
        color: #333;
        line-height: 1.5;
      }

      mat-dialog-actions {
        padding: 0;
        margin: 0;
        gap: 12px;
      }
    `,
  ],
})
export class ValidationPopupDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ValidationPopupDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ValidationPopupData
  ) {}

  onDismiss(): void {
    this.dialogRef.close(false);
  }

  onAcknowledge(): void {
    this.dialogRef.close(true);
  }
}
