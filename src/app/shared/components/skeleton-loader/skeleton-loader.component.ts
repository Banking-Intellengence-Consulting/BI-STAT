import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton-loader" [ngClass]="type">
      <div class="skeleton-content" [style.width.%]="width" [style.height.px]="height"></div>
    </div>
  `,
  styles: [`
    .skeleton-loader {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
    }
    
    .skeleton-content {
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: loading 1.5s infinite;
      border-radius: 4px;
    }
    
    @keyframes loading {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }
    
    .text {
      height: 16px;
    }
    
    .title {
      height: 24px;
    }
    
    .card {
      height: 120px;
      width: 100%;
    }
    
    .form-field {
      height: 56px;
      width: 100%;
    }
    
    .button {
      height: 36px;
      width: 120px;
    }
    
    .select {
      height: 56px;
      width: 100%;
    }
    
    .table-row {
      height: 48px;
      width: 100%;
    }
  `]
})
export class SkeletonLoaderComponent {
  @Input() type: 'text' | 'title' | 'card' | 'form-field' | 'button' | 'select' | 'table-row' = 'text';
  @Input() width: number = 100;
  @Input() height: number = 16;
} 