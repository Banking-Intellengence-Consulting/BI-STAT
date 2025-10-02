import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MtMessageLoadService,LocalConvertedMessage } from 'app/shared/services/mt-message-load.service';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslationMessageDialogComponent } from '../../../shared/components/translation-message-dialog/translation-message-dialog.component';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { FilterComponent } from 'app/shared/components/filter/filter.component';
import { MessageFilter } from 'app/shared/models/MessageFilter.model';
@Component({
  selector: 'app-sent-mt-directory',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatDialogModule, MatIconModule, MatPaginatorModule, FilterComponent],
  templateUrl: './sent-mt-directory.component.html',
  styleUrl: './sent-mt-directory.component.css'
})
export class SentMtDirectoryComponent {

  messages: LocalConvertedMessage[] = [];
  displayedColumns: string[] = ['message', 'originalmessage','creationdate', 'conversionresult','conversiondate'];
  dataSource = new MatTableDataSource<LocalConvertedMessage>(this.messages);
  filteredMessages: LocalConvertedMessage[] = [];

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
    this.messageService.getLocalConvertedMessages().subscribe({
      next: (data) => {
        this.messages = data
          .filter(message => message.creationTime) 
          .sort((a, b) => new Date(b.creationTime!).getTime() - new Date(a.creationTime!).getTime());
        this.dataSource.data = this.messages;
      },
      error: (error) => {
        console.error('Error fetching messages:', error);
      },
    });
  }

  private formatXml(xml: string): string {
    const PADDING = '  '; // Define the indentation
    const reg = /(>)(<)(\/*)/g;
    let formatted = '';
    let pad = 0;
  
    // Add line breaks and indentation
    xml = xml.replace(reg, '$1\r\n$2$3');
    xml.split('\r\n').forEach((node) => {
      let indent = 0;
      if (node.match(/.+<\/\w[^>]*>$/)) {
        indent = 0; // No change in indentation for self-closing tags
      } else if (node.match(/^<\/\w/)) {
        pad -= 1; // Decrease indentation for closing tags
      } else if (node.match(/^<\w([^>]*[^/])?>.*$/)) {
        indent = 1; // Increase indentation for opening tags
      } else {
        indent = 0; // No change for text nodes
      }
  
      formatted += PADDING.repeat(pad) + node + '\r\n';
      pad += indent;
    });
  
    return formatted.trim(); // Remove trailing spaces
  }
  
  openMessageDialog(content: string): void {
    const formattedMessage = content; 
    console.log(formattedMessage);
    this.dialog.open(TranslationMessageDialogComponent, {
      width: '600px',
      data: { message: formattedMessage },
    });
  }

  openMxMessageDialog(message: string): void {
    const formattedMessage = this.formatXml(message);
    this.dialog.open(TranslationMessageDialogComponent, {
      width: '600px',
      data: { message: formattedMessage },
    });
  }

  onFilterMessages(filter: MessageFilter): void {
        this.filteredMessages = this.messages.filter((msg) => {
        const content = msg.out || '';
    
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
          const msgDate = new Date(msg.creationTime ?? 0);
          const startOk =
            !filter.dateStart || msgDate >= new Date(filter.dateStart);
          const endOk =
            !filter.dateEnd || msgDate <= new Date(filter.dateEnd);
          const dateMatch = startOk && endOk;
  
          const msgDate2 = new Date(msg.conversionTime ?? 0);
          const startOk2 =
            !filter.dateStart1 || msgDate2 >= new Date(filter.dateStart1);
          const endOk2 =
            !filter.dateEnd1 || msgDate2 <= new Date(filter.dateEnd1);
          const dateMatch2 = startOk2 && endOk2;
    
          // Message Type
          const messageTypeMatch =
            !filter.messageType ||
            msg.id
              ?.toLowerCase()
              .includes(filter.messageType.toLowerCase());
    
          // File name
          
    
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
            referenceMatch &&
            uetrMatch &&
            ibanMatch && 
            currencyMatch &&
            dateMatch2 &&
            categoryMatch
          );
        });
    
        this.dataSource.data = this.filteredMessages;
      }
    
      onClearFilter(): void {
        this.filteredMessages = this.messages;
        this.dataSource.data = this.filteredMessages;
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
