import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MtMessageLoadService ,MtMessage} from 'app/shared/services/mt-message-load.service';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslationMessageDialogComponent } from '../../../shared/components/translation-message-dialog/translation-message-dialog.component';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { FilterComponent } from 'app/shared/components/filter/filter.component';
import { MessageFilter } from 'app/shared/models/MessageFilter.model';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-directory',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatDialogModule, MatIconModule, MatPaginatorModule,RouterModule,FilterComponent],
  templateUrl: './directory.component.html',
  styleUrl: './directory.component.css',
})
export class DirectoryComponent implements OnInit, AfterViewInit {
  messages: MtMessage[] = [];
  displayedColumns: string[] = ['filename', 'messagename','date', 'action'];
  dataSource = new MatTableDataSource<MtMessage>(this.messages);
  filteredMessages: MtMessage[] = [];

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private messageService: MtMessageLoadService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadMessages();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  private loadMessages(): void {
    this.messageService.getMessages().subscribe({
      next: (data) => {
        this.messages = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        this.dataSource.data = this.messages;
      },
      error: (error) => {
        console.error('Error fetching messages:', error);
      },
    });
  }

  onFilterMessages(filter: MessageFilter): void {
    this.filteredMessages = this.messages.filter((msg) => {
      const content = msg.message || '';

      const { amount, currency } = this.extractAmountAndCurrency(content);
    const numericAmount = parseFloat(amount);

    // Currency filter
    const currencyMatch = !filter.currency || currency === String(filter.currency);

    // Amount filter
    let amountMatch = true;
    const filterAmount = parseFloat(String(filter.amount ?? '0'));
    if (!isNaN(filterAmount) && !isNaN(numericAmount)) {
      switch (filter.operation) {
        case 'equal':
          amountMatch = numericAmount === filterAmount;
          break;
        case 'greaterThan':
          amountMatch = numericAmount > filterAmount;
          break;
        case 'lessThan':
          amountMatch = numericAmount < filterAmount;
          break;
      }
    }

      // Sender logic
      const senderMatch =
        !filter.sender ||
        this.extractSender(content).includes(filter.sender);

      // Receiver logic
      const receiverMatch =
        !filter.receiver ||
        this.extractReceiver(content).includes(filter.receiver);

      // Date Range logic
      const msgDate = new Date(msg.date);
      const startOk =
        !filter.dateStart || msgDate >= new Date(filter.dateStart);
      const endOk =
        !filter.dateEnd || msgDate <= new Date(filter.dateEnd);
      const dateMatch = startOk && endOk;

      // Message Type
      const messageTypeMatch =
        !filter.messageType ||
        msg.message_name
          ?.toLowerCase()
          .includes(filter.messageType.toLowerCase());

      // File name
      const filenameMatch =
        !filter.searchValue ||
        msg.filename
          ?.toLowerCase()
          .includes(filter.searchValue.toLowerCase());

      const referenceMatch =
      !filter.reference || this.extractReference(content).toLowerCase().includes(filter.reference.toLowerCase());

      const uetrMatch =
      !filter.uetr || this.extractUETR(content).includes(filter.uetr);

      const ibanMatch =
      !filter.iban || this.identifyIbanInMessage(content);

      const categoryMatch = (() => {
        if (!filter.category) return true;
        const match = content.match(/{2:I(\d)/); // looks for {2:I<number>
        const categoryFromMessage = match ? parseInt(match[1], 10) : null;
        return categoryFromMessage === filter.category;
      })();

      return (
        senderMatch &&
        receiverMatch &&
        dateMatch &&
        messageTypeMatch &&
        filenameMatch &&
        referenceMatch &&
        uetrMatch &&
        ibanMatch && 
        currencyMatch &&
        categoryMatch
      );
    });

    this.dataSource.data = this.filteredMessages;
  }

  onClearFilter(): void {
    this.filteredMessages = this.messages;
    this.dataSource.data = this.filteredMessages;
  }

  openMessageDialog(message: MtMessage): void {
    this.dialog.open(TranslationMessageDialogComponent, {
      width: '600px',
      data: message,
    });
  }

  private extractSender(content: string): string {
    const match = content.match(/\{1:.{3}(.{12})/);
    return match ? match[1] : '';
  }

  private extractReceiver(content: string): string {
    const match = content.match(/\{2:.{4}([^\}]+)/);
    return match ? match[1] : '';
  }

  private extractReference(content: string): string {
    const match = content.match(/:20:(.*)/);
    return match ? match[1].trim() : '';
  }

  private extractUETR(content: string): string {
    const match = content.match(/\{121:([^}]+)\}/);
    return match ? match[1] : '';
  }
  
  private identifyIbanInMessage(content: string): boolean {
    // IBAN Regex (for matching IBANs in the message content)
    const ibanRegex = /\b[A-Z]{2}\d{2}[A-Z0-9]{4,30}\b/g;
    const matches = content.match(ibanRegex);
  
    // Return true if an IBAN is found
    return matches !== null && matches.length > 0;
  }
  private extractAmountAndCurrency(content: string): { amount: string, currency: string } {
    // Match 32A: {32A:YYMMDDUSD12345,67}
    const match32A = content.match(/\{32A:\d{6}([A-Z]{3})([\d,\.]+)\}/);
    if (match32A) {
      return {
        currency: match32A[1],
        amount: match32A[2].replace(',', '')  // Remove comma if any
      };
    }
  
    // Match 33B: {33B:USD12345,67}
    const match33B = content.match(/\{33B:([A-Z]{3})([\d,\.]+)\}/);
    if (match33B) {
      return {
        currency: match33B[1],
        amount: match33B[2].replace(',', '')
      };
    }
  
    return { amount: '', currency: '' };
  }
  
}