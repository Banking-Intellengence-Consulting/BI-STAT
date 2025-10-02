import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { SkeletonLoaderComponent } from '../skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-message-header-form-skeleton',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTabsModule,
    SkeletonLoaderComponent
  ],
  template: `
    <mat-card class="enhanced-card">
      <mat-card-header>
        <mat-card-title>
          <app-skeleton-loader type="title" [width]="200"></app-skeleton-loader>
        </mat-card-title>
        <mat-card-subtitle>
          <app-skeleton-loader type="text" [width]="300"></app-skeleton-loader>
        </mat-card-subtitle>
      </mat-card-header>

      <mat-card-content>
        <mat-tab-group>
          <!-- Basic Information Tab -->
          <mat-tab label="Basic Information">
            <div class="tab-content">
              <div class="form-grid">
                <div class="form-field">
                  <app-skeleton-loader type="form-field"></app-skeleton-loader>
                </div>
                <div class="form-field">
                  <app-skeleton-loader type="form-field"></app-skeleton-loader>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- Sender & Receiver Tab -->
          <mat-tab label="Sender & Receiver">
            <div class="tab-content">
              <div class="form-grid">
                <div class="form-field">
                  <app-skeleton-loader type="form-field"></app-skeleton-loader>
                </div>
                <div class="form-field">
                  <app-skeleton-loader type="form-field"></app-skeleton-loader>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- Additional Options Tab -->
          <mat-tab label="Additional Options">
            <div class="tab-content">
              <div class="form-grid">
                <div class="form-field">
                  <app-skeleton-loader type="form-field"></app-skeleton-loader>
                </div>
                <div class="form-field">
                  <app-skeleton-loader type="form-field"></app-skeleton-loader>
                </div>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
      padding: 20px;
    }
    
    .form-field {
      margin-bottom: 16px;
    }
    
    .tab-content {
      padding: 16px 0;
    }
  `]
})
export class MessageHeaderFormSkeletonComponent {} 