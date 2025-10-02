import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatProgressSpinnerModule],
  template: `
    <div class="p-6 flex flex-col items-center justify-center">
      <div class="animate-spin mb-4">
        <mat-spinner diameter="48" color="primary"></mat-spinner>
      </div>
      <h2 class="text-xl font-semibold text-[#152540] mb-2">Generating Report</h2>
      <p class="text-gray-600 text-center">
        Please wait while we prepare your comprehensive SWIFT traffic analysis report...
      </p>
      <div class="mt-4 text-sm text-gray-500">
        This may take a few moments
      </div>
    </div>
  `
})
export class LoadingDialogComponent {} 