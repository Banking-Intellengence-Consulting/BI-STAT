import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Currency } from '../../models/currency.model';
import { MessageFilter } from '../../models/MessageFilter.model';
import { CurrencyService } from '../../services/currency.service';

@Component({
  selector: 'message-filter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatChipsModule,
    MatDatepickerModule,
    MatDialogModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.css']
})
export class FilterComponent implements OnInit {
  @Input() type: 'default' | 'converted' | 'archived' = 'default';
  @Input() loading = false;
  @Output() onFilter = new EventEmitter<MessageFilter>();
  @Output() clear = new EventEmitter<void>();

  messageFilter: MessageFilter = new MessageFilter();
  currencyList: Currency[] = [];

  constructor(private currencyService: CurrencyService) {}

  ngOnInit(): void {
    this.initializeFilter();
    this.loadCurrencies();
  }

  private initializeFilter(): void {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    this.messageFilter = {
      ...new MessageFilter(),
      dateStart: thirtyDaysAgo.toISOString(),
      dateEnd: today.toISOString(),
      operation: 'equal'
    };
  }

  private loadCurrencies(): void {
    this.currencyService.findAll().subscribe({
      next: (currencies) => {
        this.currencyList = currencies;
      },
      error: (error) => {
        console.error('Error loading currencies:', error);
      }
    });
  }

  get messageTypeList(): string[] {
    return ['101', '103', '202', '700', '760'];
  }

  get directionList(): string[] {
    return ['Input', 'Output'];
  }

  formatCurrency(currency: Currency): string {
    return `${currency.code} - ${currency.name}`;
  }

  applyFilter(): void {
    // Format dates to ISO string if they exist
    const filter = {
      ...this.messageFilter,
      dateStart: this.messageFilter.dateStart ? new Date(this.messageFilter.dateStart).toISOString() : undefined,
      dateEnd: this.messageFilter.dateEnd ? new Date(this.messageFilter.dateEnd).toISOString() : undefined
    };

    this.onFilter.emit(filter);
  }

  clearFilter(): void {
    this.initializeFilter();
    this.clear.emit();
  }
}
