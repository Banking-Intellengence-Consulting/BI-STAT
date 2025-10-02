import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-report-filter-dialog-financial-transfer',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatCheckboxModule,
    MatButtonModule,
    FormsModule
  ],
  template: `
    <div class="p-6">
      <h2 class="text-xl font-bold mb-4 text-[#152540]">Select Report Sections</h2>
      <div class="space-y-4">
        <div class="flex items-center">
          <mat-checkbox [(ngModel)]="filters.allSections" (change)="toggleAll()">
            Generate Complete Report
          </mat-checkbox>
        </div>
        <div class="space-y-2">
          <div class="flex items-center">
            <mat-checkbox [(ngModel)]="filters.FinancialInstitutionTransfersI" [disabled]="filters.allSections">
            Financial Institution Transfers (Input)
            </mat-checkbox>
          </div>
          <div class="flex items-center">
            <mat-checkbox [(ngModel)]="filters.FinancialInstitutionTransfersO" [disabled]="filters.allSections">
            Financial Institution Transfers (Output)
            </mat-checkbox>
          </div>
     
       
          
        </div>
      </div>
      <div class="flex justify-end gap-4 mt-6">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" (click)="onConfirm()">Generate Report</button>
      </div>
    </div>
  `
})
export class ReportFilterDialogFinancialTransferComponent {
  filters = {
    allSections: true,
    FinancialInstitutionTransfersI: true,
    FinancialInstitutionTransfersO: true,
    
  };

  constructor(
    public dialogRef: MatDialogRef<ReportFilterDialogFinancialTransferComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  toggleAll() {
    const allSections = this.filters.allSections;
    this.filters.FinancialInstitutionTransfersI = allSections;
    this.filters.FinancialInstitutionTransfersO = allSections;
 
  }

  onConfirm() {
    this.dialogRef.close(this.filters);
  }

  onCancel() {
    this.dialogRef.close();
  }
} 