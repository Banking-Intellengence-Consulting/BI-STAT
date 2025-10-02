import { Component, Input } from '@angular/core';
import { SwiftMessage } from 'app/shared/models/swift-message.model';
import { MessageService } from 'app/shared/services/message.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-message-header',
  templateUrl: './message-header.component.html',
  styleUrls: ['./message-header.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class MessageHeaderComponent {
  @Input() message: SwiftMessage | null = null;

  getStatusClass(): string {
    if (!this.message) return '';

    switch (this.message.status) {
      case 'draft':
        return 'status-draft';
      case 'validated':
        return 'status-validated';
      case 'ready':
        return 'status-ready';
      case 'sent':
        return 'status-sent';
      default:
        return '';
    }
  }
}
