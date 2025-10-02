import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { ExcelReportService } from '../../services/excel-report.service';
import { MatIconModule } from '@angular/material/icon';
import { LoadingDialogComponent } from '../loading-dialog/loading-dialog.component';

@Component({
  selector: 'app-report-filter-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatCheckboxModule,
    MatButtonModule,
    FormsModule,
    MatIconModule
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
            <mat-checkbox [(ngModel)]="filters.messageDistribution" [disabled]="filters.allSections">
              Message Distribution
            </mat-checkbox>
          </div>
          <div class="flex items-center">
            <mat-checkbox [(ngModel)]="filters.transactionAnalysis" [disabled]="filters.allSections">
              Transaction Analysis
            </mat-checkbox>
          </div>
          <div class="flex items-center">
            <mat-checkbox [(ngModel)]="filters.topClients" [disabled]="filters.allSections">
              Top 20 Clients
            </mat-checkbox>
          </div>
          <div class="flex items-center">
            <mat-checkbox [(ngModel)]="filters.topCounterparties" [disabled]="filters.allSections">
              Top 20 Counterparties
            </mat-checkbox>
          </div>
          <div class="flex items-center">
            <mat-checkbox [(ngModel)]="filters.topCurrencies" [disabled]="filters.allSections">
              Top 20 Currencies
            </mat-checkbox>
          </div>
          <div class="flex items-center">
            <mat-checkbox [(ngModel)]="filters.boughtSold" [disabled]="filters.allSections">
              Bought/Sold per Currency
            </mat-checkbox>
          </div>
          <div class="flex items-center">
            <mat-checkbox [(ngModel)]="filters.correspondents" [disabled]="filters.allSections">
              Balance of Correspondents
            </mat-checkbox>
          </div>
        </div>
      </div>
      <div class="flex justify-end gap-4 mt-6">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" (click)="onGenerateExcel()" class="mr-2">
          <mat-icon>table_chart</mat-icon>
          Generate Excel
        </button>
        <button mat-raised-button color="primary" (click)="onConfirm()">
          <mat-icon>picture_as_pdf</mat-icon>
          Generate PDF
        </button>
      </div>
    </div>
  `
})
export class ReportFilterDialogComponent {
  filters = {
    allSections: true,
    topClients: true,
    topCounterparties: true,
    topCurrencies: true,
    boughtSold: true,
    correspondents: true,
    messageDistribution: true,
    transactionAnalysis: true
  };

  constructor(
    public dialogRef: MatDialogRef<ReportFilterDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private excelReportService: ExcelReportService,
    private dialog: MatDialog
  ) {}

  toggleAll() {
    const allSections = this.filters.allSections;
    this.filters.topClients = allSections;
    this.filters.topCounterparties = allSections;
    this.filters.topCurrencies = allSections;
    this.filters.boughtSold = allSections;
    this.filters.correspondents = allSections;
    this.filters.messageDistribution = allSections;
    this.filters.transactionAnalysis = allSections;
  }

  async onGenerateExcel() {
    try {
      const dashboardElement = document.getElementById('dashboard');
      if (dashboardElement) {
        // Show loading dialog
        const loadingDialog = this.dialog.open(LoadingDialogComponent, {
          width: '400px',
          disableClose: true
        });

        try {
          await this.excelReportService.generateReport(this.filters, dashboardElement);
          this.dialogRef.close();
        } finally {
          loadingDialog.close();
        }
      }
    } catch (error) {
      console.error('Error generating Excel:', error);
    }
  }

  onConfirm() {
    this.dialogRef.close(this.filters);
  }

  onCancel() {
    this.dialogRef.close();
  }
} 