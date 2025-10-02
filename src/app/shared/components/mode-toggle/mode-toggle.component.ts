import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MessageMode } from 'app/shared/models/swift-message.model';
@Component({
  selector: 'app-mode-toggle',
  templateUrl: './mode-toggle.component.html',
  styleUrls: ['./mode-toggle.component.scss'],
  standalone: true,
  imports: [CommonModule, MatButtonToggleModule, MatIconModule],
})
export class ModeToggleComponent {
  @Input() mode: MessageMode = 'prompted';
  @Output() modeChange = new EventEmitter<MessageMode>();

  toggleMode(newMode: MessageMode): void {
    if (this.mode !== newMode) {
      this.modeChange.emit(newMode);
    }
  }
}
