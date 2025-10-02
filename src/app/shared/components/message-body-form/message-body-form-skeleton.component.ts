import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { SkeletonLoaderComponent } from '../skeleton-loader/skeleton-loader.component';

@Component({
    selector: 'app-message-body-form-skeleton',
    standalone: true,
    imports: [CommonModule, MatCardModule, SkeletonLoaderComponent],
    template: `
        <mat-card>
            <mat-card-header>
                <mat-card-title>
                    <app-skeleton-loader type="title" [width]="150"></app-skeleton-loader>
                </mat-card-title>
                <mat-card-subtitle>
                    <app-skeleton-loader type="text" [width]="250"></app-skeleton-loader>
                </mat-card-subtitle>
            </mat-card-header>

            <mat-card-content>
                <div class="form-fields scrollable-container">
                    <!-- Sequence skeleton -->
                    <div class="sequence-container">
                        <div class="sequence-header">
                            <h5>
                                <app-skeleton-loader type="title" [width]="120"></app-skeleton-loader>
                            </h5>
                            <app-skeleton-loader type="button" [width]="40"></app-skeleton-loader>
                        </div>

                        <div class="sequence-instance">
                            <div class="sequence-fields">
                                <div class="sequence-field" *ngFor="let i of [1, 2, 3]">
                                    <app-skeleton-loader type="form-field"></app-skeleton-loader>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Regular fields skeleton -->
                    <div class="form-field" *ngFor="let i of [1, 2, 3, 4]">
                        <div class="regular-field-container">
                            <div class="regular-field-content">
                                <app-skeleton-loader type="form-field"></app-skeleton-loader>
                            </div>
                        </div>
                    </div>
                </div>
            </mat-card-content>
        </mat-card>
    `,
    styles: [
        `
            .form-fields {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
                gap: 24px;
                padding: 24px;
            }

            .sequence-container {
                margin: 20px 0;
                background-color: #ffffff;
                border-radius: 8px;
                box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
                padding: 16px;
            }

            .sequence-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 16px;
                padding: 0 8px;
            }

            .sequence-instance {
                margin-bottom: 20px;
            }

            .sequence-fields {
                padding: 20px;
                background-color: #ffffff;
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
            }

            .sequence-field {
                margin-bottom: 20px;
            }

            .regular-field-container {
                background-color: #ffffff;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 20px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
                border: 1px solid #e9ecef;
            }
        `,
    ],
})
export class MessageBodyFormSkeletonComponent {}
