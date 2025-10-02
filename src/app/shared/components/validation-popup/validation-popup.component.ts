import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NetworkValidationIssue } from '../../validation/mt103-network-validation';

@Component({
  selector: 'app-validation-popup',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="popup-container">
      <div class="popup-header">
        <mat-icon [class]="data.issue.type">{{
          data.issue.type === 'error' ? 'error' : 'warning'
        }}</mat-icon>
        <h2>{{ data.issue.type | titlecase }} - Rule {{ data.issue.rule }}</h2>
      </div>

      <div class="popup-content">
        <p><strong>Field:</strong> {{ data.issue.field }}</p>
        <p><strong>Message:</strong> {{ data.issue.message }}</p>
      </div>

      <div class="popup-actions">
        <button mat-button color="primary" [mat-dialog-close]="true">
          Acknowledge
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .popup-container {
        padding: 24px;
        min-width: 400px;
      }

      .popup-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
      }

      .popup-header h2 {
        margin: 0;
        font-size: 1.2rem;
      }

      .error {
        color: #d32f2f;
      }

      .warning {
        color: #ed6c02;
      }

      .popup-content {
        margin-bottom: 24px;
      }

      .popup-content p {
        margin: 8px 0;
        line-height: 1.5;
      }

      .popup-actions {
        display: flex;
        justify-content: flex-end;
      }
    `,
  ],
})
export class ValidationPopupComponent {
  constructor(
    public dialogRef: MatDialogRef<ValidationPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { issue: NetworkValidationIssue }
  ) {}
}
