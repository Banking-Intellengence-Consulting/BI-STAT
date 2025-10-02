import { JsonPipe } from '@angular/common';
import { Component, Inject, inject, Input } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MessageFilter } from 'app/shared/models/MessageFilter.model';
import { MessageMtService } from 'app/shared/services/messageMT.service';
import { MessageMxService } from 'app/shared/services/messageMX.service';


interface MessageType {
  value: string;
  viewValue: string;
}

interface MessageTypeGroup {
  disabled?: boolean;
  name: string;
  messageType: MessageType[];
}

@Component({
  selector: 'app-generate-report-dialog',
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatCheckboxModule,
    ReactiveFormsModule,
    MatRadioModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './generate-report-dialog.component.html',
  styleUrl: './generate-report-dialog.component.css',
})
export class GenerateReportDialogComponent {
  messageFilter: MessageFilter = new MessageFilter();
  isMT: boolean = false;
  isMX: boolean = false;

  private readonly _formBuilder = inject(FormBuilder);
  messageTypeControl = new FormControl('');

  readonly selectedFields = this._formBuilder.group({
    messageType: false,
    messageDirection: false,
    sender: false,
    receiver: false,
    amount: false,
    currency: false,
    uetr: false,
    correspondantInstutition: false,
    correspondantCountry: false,
    country: false,
  });

  fields: string[] = [];

  readonly selectedExpression = this._formBuilder.group({
    getFieldValue: false,
    sum: false,
    count: false,
  });

  messageTypes: MessageTypeGroup[] = [
    {
      name: 'MT1xx',
      messageType: [
        { value: '101', viewValue: 'MT101' },
        { value: '102', viewValue: 'MT102' },
        { value: '103', viewValue: 'MT103' },
      ],
    },
  ];
  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { messageFilter: MessageFilter; isMT: boolean; isMx: boolean },
    private messageMtService: MessageMtService,
    private messageMxService: MessageMxService
  ) {
    this.messageFilter = data.messageFilter;
    this.isMT = data.isMT;
    this.isMX = data.isMx;
  }

  generateMtPdf() {
    // Retrieve current form values
    const formValues = this.selectedFields.value as {
      [key: string]: boolean | null;
    };

    // Populate `fields` array with controls set to `true`
    this.fields = Object.keys(formValues).filter((key) => formValues[key]);
    if (this.isMT) {
      this.messageMtService
        .generatePdf(this.fields, this.messageFilter)
        .subscribe(
          (response: Blob) => {
            const blobUrl = window.URL.createObjectURL(response);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = 'reporting_list.pdf';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
          },
          (error) => {
            console.error('Error downloading PDF', error);
          }
        );
    } else if (this.isMX) {
      this.messageMxService
        .generatePdf(this.fields, this.messageFilter)
        .subscribe(
          (response: Blob) => {
            const blobUrl = window.URL.createObjectURL(response);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = 'reporting_list.pdf';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
          },
          (error) => {
            console.error('Error downloading PDF', error);
          }
        );
    }
  }
}
