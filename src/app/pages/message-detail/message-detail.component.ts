import { Component, inject, OnInit } from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MessageMtService } from 'app/shared/services/messageMT.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RootMTMessage } from 'app/shared/models/MTMessage';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTreeModule } from '@angular/material/tree';
import { CommonModule } from '@angular/common';
import { ISwiftMessage, SwiftMtMessage } from 'app/shared/models/SwiftMessage.model';
import { MessageMxService } from 'app/shared/services/messageMX.service';
import { RemoveAttributePipe } from "../../shared/utils/remove-attribut.pipe";

@Component({
  selector: 'app-message-detail',
  standalone: true,
  imports: [
    MatMenuModule,
    MatIconModule,
    MatDividerModule,
    MatTabsModule,
    MatTreeModule,
    CommonModule,
    RemoveAttributePipe
],
  templateUrl: './message-detail.component.html',
  styleUrl: './message-detail.component.css',
})
export class MessageDetailComponent implements OnInit {
  messageId: string | null = null;
  messageType: string | null = 'MT';
  messageDetails: any = {};
  tagMap: any = {};
  
  // Tree view state
  expandedSections: { [key: string]: boolean } = {};

  constructor(private route: ActivatedRoute, private router: Router) {}

  private messageMtService = inject(MessageMtService);
  private messageMxService = inject(MessageMxService);

  ngOnInit(): void {
    this.messageId = this.route.snapshot.paramMap.get('id');
    this.messageType = this.route.snapshot.paramMap.get('type');
    
    if (!this.messageId) {
      console.error('No message ID provided');
      return;
    }
    
    if (this.messageType == 'MT') {
      this.messageMtService.findOne(this.messageId).subscribe({
        next: (data) => {
          console.log('MT message data received:', data);
          this.messageDetails = data;
          // Extract tagMap from swiftMessage.block4 if it exists
          if (data.swiftMessage && data.swiftMessage.block4 && data.swiftMessage.block4.tagMap) {
            this.tagMap = data.swiftMessage.block4.tagMap;
          }
        },
        error: (error) => {
          console.error('Error loading MT message:', error);
        }
      });
    } else if (this.messageType == 'MX') {
      this.messageMxService.findOne(this.messageId).subscribe({
        next: (data) => {
          console.log('MX message data received:', data);
          this.messageDetails = data;
          // Extract tagMap from swiftMessage.block4 if it exists
          if (data.swiftMessage && data.swiftMessage.block4 && data.swiftMessage.block4.tagMap) {
            this.tagMap = data.swiftMessage.block4.tagMap;
          }
        },
        error: (error) => {
          console.error('Error loading MX message:', error);
        }
      });
    } else {
      console.error('Invalid message type:', this.messageType);
    }
  }

  Stringify(swiftMessage: any): string {
    return JSON.stringify(swiftMessage);
  }

  // Helper method to get field value from tagMap
  getFieldValue(fieldName: string): string {
    return this.tagMap[fieldName] || '';
  }

  // Helper method to get amount based on message type
  getAmount(): string {
    const messageType = this.messageDetails.messageType;
    
    if (messageType === '103') {
      // For MT103, use field 32A
      return this.getFieldValue('32A') || this.messageDetails.amount?.toString() || 'N/A';
    } else if (messageType === '700') {
      // For MT700, use field 32B
      return this.getFieldValue('32B') || this.messageDetails.boughtAmount?.toString() || 'N/A';
    } else {
      // For other message types, try common fields
      return this.getFieldValue('32A') || this.getFieldValue('32B') || 
             this.messageDetails.amount?.toString() || this.messageDetails.boughtAmount?.toString() || 'N/A';
    }
  }

  // Helper method to get currency based on message type
  getCurrency(): string {
    const messageType = this.messageDetails.messageType;
    
    if (messageType === '103') {
      // For MT103, extract currency from field 32A or use the currency field
      const field32A = this.getFieldValue('32A');
      if (field32A) {
        // Extract currency from format like "250526USD6000,00"
        const currencyMatch = field32A.match(/[A-Z]{3}/);
        if (currencyMatch) {
          return currencyMatch[0];
        }
      }
      return this.messageDetails.currency || 'N/A';
    } else {
      // For other message types, use the currency field
      return this.messageDetails.boughtAmountCurreny || this.messageDetails.currency || 'N/A';
    }
  }

  // Helper method to get ordering customer
  getOrderingCustomer(): string {
    const messageType = this.messageDetails.messageType;
    
    if (messageType === '103') {
      // For MT103, use field 50K
      return this.getFieldValue('50K') || this.messageDetails.orderingCustomer || 'N/A';
    } else if (messageType === '700') {
      // For MT700, use field 50
      return this.getFieldValue('50') || this.messageDetails.orderingCustomer || 'N/A';
    } else {
      return this.messageDetails.orderingCustomer || 'N/A';
    }
  }

  // Helper method to get beneficiary customer
  getBeneficiaryCustomer(): string {
    const messageType = this.messageDetails.messageType;
    
    if (messageType === '103') {
      // For MT103, use field 59
      return this.getFieldValue('59') || this.messageDetails.beneficiaryCustomer || 'N/A';
    } else if (messageType === '700') {
      // For MT700, use field 59
      return this.getFieldValue('59') || this.messageDetails.beneficiaryCustomer || 'N/A';
    } else {
      return this.messageDetails.beneficiaryCustomer || 'N/A';
    }
  }

  // Helper method to format date
  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Helper method to get value date
  getValueDate(): string {
    if (this.messageDetails.valueDate) {
      return this.formatDate(this.messageDetails.valueDate);
    }
    
    // Try to extract date from field 32A for MT103
    const field32A = this.getFieldValue('32A');
    if (field32A) {
      // Extract date from format like "250526USD6000,00"
      const dateMatch = field32A.match(/^(\d{6})/);
      if (dateMatch) {
        const dateStr = dateMatch[1];
        const year = '20' + dateStr.substring(0, 2);
        const month = dateStr.substring(2, 4);
        const day = dateStr.substring(4, 6);
        return `${year}-${month}-${day}`;
      }
    }
    
    return 'N/A';
  }

  // MX helpers
  isMx(): boolean {
    return (
      (this.messageDetails?.swiftMessage?.fileFormat || '').toUpperCase() === 'MX' ||
      (this.messageDetails?.messageType || '').includes('.')
    );
  }

  private getMxReference(): string {
    const swift = this.messageDetails?.swiftMessage || {};
    return (
      swift.reference ||
      swift.Ref ||
      swift.GrpHdr?.MsgId ||
      swift.GroupHeader?.MsgId ||
      this.messageDetails?.uetr ||
      this.messageDetails?.reference ||
      this.getFieldValue('20') ||
      'N/A'
    );
  }

  private getMxCreation(): string {
    const swift = this.messageDetails?.swiftMessage || {};
    const raw = (
      swift.CreDtTm ||
      swift.creationDateTime ||
      swift.CreationDateTime ||
      swift.GrpHdr?.CreDtTm ||
      swift.GrpHdr?.CreationDateTime ||
      swift.GroupHeader?.CreDtTm ||
      swift.GroupHeader?.CreationDateTime ||
      swift.appHdr?.creDt ||
      swift.creationDate ||
      this.messageDetails?.createdAt ||
      null
    );
    return raw ? this.formatDate(raw) : 'N/A';
  }

  getReference(): string {
    if (this.isMx()) {
      return this.getMxReference();
    }
    // MT: prefer field 20, then explicit reference
    return this.getFieldValue('20') || this.messageDetails?.reference || 'N/A';
  }

  getCreation(): string {
    if (this.isMx()) {
      return this.getMxCreation();
    }
    return this.messageDetails?.createdAt ? this.formatDate(this.messageDetails.createdAt) : 'N/A';
  }

  getMxFields(): Array<{ label: string; value: any }> {
    const swift = this.messageDetails?.swiftMessage || {};
    return [
      { label: 'ID', value: this.messageDetails?.id },
      { label: 'Category Name', value: this.messageDetails?.messageCategoryName },
      { label: 'UETR', value: this.messageDetails?.uetr },
      { label: 'Message Category', value: this.messageDetails?.messageCategory },
      { label: 'Message Type', value: this.messageDetails?.messageType },
      { label: 'Direction', value: this.messageDetails?.direction },
      { label: 'Sender', value: this.messageDetails?.sender },
      { label: 'Receiver', value: this.messageDetails?.receiver },
      { label: 'Is Input', value: this.messageDetails?.isInput },
      { label: 'Is Output', value: this.messageDetails?.isOutput },
      { label: 'Variant', value: this.messageDetails?.variant },
      { label: 'Correspondent BIC Country', value: this.messageDetails?.correspondantBicCountry },
      { label: 'File Format', value: swift?.fileFormat },
      { label: 'Reference', value: this.getReference() },
      { label: 'Creation', value: this.getCreation() },
    ];
  }

  // Tree view methods
  toggleSection(section: string): void {
    this.expandedSections[section] = !this.expandedSections[section];
  }

  isExpanded(section: string): boolean {
    return this.expandedSections[section] || false;
  }

  // Helper method to get human-readable field descriptions
  getFieldDescription(fieldName: string): string {
    const fieldDescriptions: { [key: string]: string } = {
      '20': 'Transaction Reference Number',
      '21': 'Related Reference',
      '23B': 'Bank Operation Code',
      '32A': 'Value Date/Currency/Interbank Settled Amount',
      '32B': 'Currency/Instructed Amount',
      '50': 'Ordering Customer',
      '50K': 'Ordering Customer (with account)',
      '52A': 'Ordering Institution',
      '53A': 'Sender\'s Correspondent',
      '54A': 'Receiver\'s Correspondent',
      '56A': 'Intermediary',
      '57A': 'Account With Institution',
      '59': 'Beneficiary',
      '70': 'Remittance Information',
      '71A': 'Details of Charges',
      '71B': 'Details of Charges',
      '71F': 'Sender\'s Charges',
      '71G': 'Receiver\'s Charges',
      '72': 'Sender to Receiver Information',
      '77A': 'Regulatory Reporting',
      '77B': 'Regulatory Reporting',
      '78': 'Beneficiary Instructions',
      '79': 'Narrative',
      '108': 'Message User Reference',
      '111': 'Service Type Identifier',
      '121': 'Unique End-to-end Transaction Reference',
      '27': 'Sequence of Total',
      '40A': 'Form of Documentary Credit',
      '40E': 'Applicable Rules',
      '31C': 'Date of Issue',
      '31D': 'Date and Place of Expiry',
      '39A': 'Percentage Credit Amount Tolerance',
      '39B': 'Maximum Credit Amount',
      '39C': 'Additional Amounts Covered',
      '41A': 'Available With... By...',
      '42A': 'Drawee',
      '42C': 'Drafts at...',
      '42D': 'Drawee',
      '42M': 'Mixed Payment Details',
      '42P': 'Deferred Payment Details',
      '43P': 'Partial Shipments',
      '43T': 'Transhipment',
      '44A': 'Place of Taking in Charge/Dispatch from.../Place of Receipt',
      '44B': 'Place of Final Destination/For Transportation to.../Place of Delivery',
      '44C': 'Latest Date of Shipment',
      '44D': 'Shipment Period',
      '44E': 'Port of Loading/Airport of Departure',
      '44F': 'Port of Discharge/Airport of Destination',
      '45A': 'Description of Goods and/or Services',
      '46A': 'Documents Required',
      '47A': 'Additional Conditions',
      '48': 'Period for Presentation',
      '49': 'Confirmation Instructions',
      '58A': 'Reimbursing Bank',
      '59A': 'Beneficiary Bank'
    };
    
    return fieldDescriptions[fieldName] || `Field ${fieldName}`;
  }

  // Helper method to format field values for display
  formatFieldValue(fieldName: string, value: string): string {
    if (!value) return 'N/A';
    
    // Remove common prefixes and format for better readability
    let formattedValue = value;
    
    // Remove account prefixes like "/MR400500600700800900"
    formattedValue = formattedValue.replace(/^\/[A-Z]{2}\d+/, '');
    
    // Clean up extra whitespace and line breaks
    formattedValue = formattedValue.trim();
    
    return formattedValue;
  }
}
