import { Component, OnInit } from '@angular/core';
import { MessageService } from 'app/shared/services/message.service';
import { SwiftMessage } from 'app/shared/models/swift-message.model';
import { MessageMode } from 'app/shared/models/swift-message.model';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonModule } from '@angular/common';
import { MessageSidebarComponent } from '../message-sidebar/message-sidebar.component';
import { MessageHeaderComponent } from '../message-header/message-header.component';
import { MessageStepperComponent } from '../message-stepper/message-stepper.component';
import { ModeToggleComponent } from '../mode-toggle/mode-toggle.component';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MtMessageService } from 'app/shared/services/mt-message.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-message-creator',
  standalone: true,
  templateUrl: './message-creator.component.html',
  styleUrls: ['./message-creator.component.scss'],
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatButtonToggleModule,
    MatExpansionModule,
    // MessageSidebarComponent,
    // MessageHeaderComponent,
    MessageStepperComponent,
    // ModeToggleComponent,
    MatSidenavModule,
    MatSelectModule,
    FormsModule,
    MatFormFieldModule,
  ],
})
export class MessageCreatorComponent implements OnInit {
  activeMode: MessageMode = 'prompted';
  currentMessage$: Observable<SwiftMessage>;
  selectedQueue: string = '';

  constructor(
    private messageService: MessageService,
    private mtMessageService: MtMessageService,
    private snackBar: MatSnackBar
  ) {
    this.currentMessage$ = this.messageService.currentMessage$;
  }

  ngOnInit(): void {}

  setMode(mode: MessageMode): void {
    this.activeMode = mode;
  }

  loadTemplate(template: any): void {
    this.messageService.loadTemplate(template);
  }

  handleSaveDraft(): void {
    this.messageService.getCurrentFormValues().subscribe(formValues => {
      // Get the raw form values from the current state
      const draftData = {
        header: formValues.header,
        body: formValues.body,
        rawFormValues: this.messageService.getCurrentMessage().rawFormValues,
      };

      this.mtMessageService.saveDraft(draftData).subscribe(
        response => {
          this.snackBar.open('Template saved successfully', 'Close', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar'],
          });
        },
        error => {
          console.error('Error saving draft:', error);
          this.snackBar.open('Error saving draft', 'Close', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar'],
          });
        }
      );
    });
  }

  handleExport(): void {
    this.messageService.exportMessage();
  }

  handleSend(): void {
    this.messageService.sendToSwift();
  }

  handleDispose(): void {
    if (!this.selectedQueue) {
      this.snackBar.open('Please select a queue first', 'Close', {
        duration: 3000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
      });
      return;
    }

    this.messageService.getCurrentFormValues().subscribe(formValues => {
      console.log('Form values:', formValues);
      const messageData = {
        header: formValues.header,
        body: formValues.body,
        rawFormValues: formValues.rawFormValues.bodyForm,
        messageType: formValues.header?.messageType,
        queue: this.selectedQueue,
        status: 'PENDING',
      };
      console.log('Message data:', messageData);
      this.mtMessageService.createMessage(messageData).subscribe({
        next: response => {
          this.snackBar.open(
            `Message disposed to ${this.selectedQueue}`,
            'Close',
            {
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['success-snackbar'],
            }
          );
          this.messageService.disposeMessage();
        },
        error: error => {
          console.error('Error disposing message:', error);
          this.snackBar.open('Error disposing message', 'Close', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar'],
          });
        },
      });
    });
  }
}
