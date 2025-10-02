import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-message-body-form-skeleton',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Message Body</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div class="form-grid">
          <div class="form-field" *ngFor="let i of [1,2,3,4,5]">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Loading...</mat-label>
              <input matInput disabled>
            </mat-form-field>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      padding: 1rem;
    }
    .form-field {
      width: 100%;
    }
    .full-width {
      width: 100%;
    }
  `]
})
export class MessageBodyFormSkeletonComponent {} 