import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal,
  viewChild,
  ViewChild,
} from '@angular/core';
import {
  MatTableModule,
  MatTable,
  MatTableDataSource,
} from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';

import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { CommonModule } from '@angular/common';

import { provideNativeDateAdapter } from '@angular/material/core';
import { MatChipInputEvent } from '@angular/material/chips';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { FilterComponent } from 'app/shared/components/filter/filter.component';
import { ISwiftMessage } from 'app/shared/models/SwiftMessage.model';
import { MessageMtService } from 'app/shared/services/messageMT.service';
import { MessageMxService } from 'app/shared/services/messageMX.service';
import { MessageFilter } from 'app/shared/models/MessageFilter.model';
import { GenerateReportDialogComponent } from 'app/shared/components/generate-report-dialog/generate-report-dialog.component';


@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css',
  standalone: true,
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatMenuModule,
    MatButtonModule,
    MatIconModule,
    CommonModule,
    FilterComponent,
    RouterLink,
    MatCardModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter()],
})
export class MessagesComponent implements AfterViewInit, OnInit {
  selectedFile: File | null = null;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatTable) table!: MatTable<ISwiftMessage>;
  dataSource = new MatTableDataSource<ISwiftMessage>([]);
  private messageMtService = inject(MessageMtService);
  private messageMxService = inject(MessageMxService);
  private cdr = inject(ChangeDetectorRef);
  fileName = '';
  readonly filtersValue = signal<any[]>([]);
  readonly announcer = inject(LiveAnnouncer);
  readonly dialog = inject(MatDialog);
  readonly menuTrigger = viewChild.required(MatMenuTrigger);
  isMT: boolean = false;
  isMX: boolean = false;
  messageFilter: MessageFilter = new MessageFilter();

  openGenerateReport() {
    const dialogRef = this.dialog.open(GenerateReportDialogComponent, {
      restoreFocus: false,
      width: '1000px',
      data: {
        messageFilter: this.messageFilter,
        isMT: this.isMT,
        isMx: this.isMX,
      },
    });
    dialogRef.afterClosed().subscribe(() => this.menuTrigger().focus());
  }

  constructor(private route: ActivatedRoute) {}

  displayedColumns = [
    'messageType',
    'messageDirection',
    'sender',
    'receiver',
    'amount',
    'currency',
    'date',
    'action',
  ];

  ngOnInit(): void {
    console.log('=== MessagesComponent Debug ===');
    console.log('MessagesComponent ngOnInit called');
    console.log('Current URL:', window.location.href);
    console.log('Route path:', this.route.snapshot.url);
    console.log('Route params:', this.route.snapshot.params);
    console.log('Route data:', this.route.snapshot.data);
    console.log('Route query params:', this.route.snapshot.queryParams);
    
    // Get the type from the parent route data
    const parentRoute = this.route.parent;
    if (parentRoute) {
      parentRoute.data.subscribe(data => {
        console.log('Parent route data received:', data);
        const type = data['type'];
        console.log('Type from parent route data:', type);
        if (type === 'mt') {
          console.log('Loading MT data');
          this.isMT = true;
          this.isMX = false;
          this.loadDataMT();
        } else if (type === 'mx') {
          console.log('Loading MX data');
          this.isMX = true;
          this.isMT = false;
          this.loadDataMX();
        } else {
          console.log('Unknown type:', type);
          console.log('Available data keys:', Object.keys(data));
        }
      });
    } else {
      console.log('No parent route found');
    }
    
    // Also check route params as fallback
    this.route.params.subscribe(params => {
      console.log('Route params received:', params);
    });
  }

  downloadPdfById(id: number) {
    if (this.isMT) {
      this.messageMtService.generatePdfById(id).subscribe(
        (response: Blob) => {
          const blobUrl = window.URL.createObjectURL(response);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = 'reporting_details.pdf';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(blobUrl);
        },
        error => {
          console.error('Error downloading PDF', error);
        }
      );
    } else if (this.isMX) {
      this.messageMxService.generatePdfById(id).subscribe(
        (response: Blob) => {
          const blobUrl = window.URL.createObjectURL(response);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = 'reporting_details.pdf';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(blobUrl);
        },
        error => {
          console.error('Error downloading PDF', error);
        }
      );
    }
  }

  filterMessages(filter: MessageFilter) {
    this.messageFilter = filter;
    if (this.isMT) {
      this.loadDataMT(filter);
    } else if (this.isMX) {
      this.loadDataMX(filter);
    }
  }

  clearFilter() {
    if (this.isMT) {
      this.loadDataMT();
    } else if (this.isMX) {
      this.loadDataMX();
    }
  }

  add(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();

    // Add our fruit
    if (value) {
      this.filtersValue.update(filtersValue => [...filtersValue, value]);
    }

    // Clear the input value
    event.chipInput!.clear();
  }

  remove(filterValue: any): void {
    this.filtersValue.update(fruits => {
      const index = fruits.indexOf(filterValue);
      if (index < 0) {
        return fruits;
      }

      fruits.splice(index, 1);
      this.announcer.announce(`Removed ${filterValue}`);
      return [...fruits];
    });
  }

  loadDataMT(filter?: MessageFilter) {
    console.log('loadDataMT called with filter:', filter);
    let page = this.getPage();

    if (this.isMT) {
      console.log('Calling messageMtService.findAll');
      this.messageMtService.findAll(page, filter).subscribe({
        next: (response) => {
          console.log('MT data received:', response.content);
          console.log('Total MT messages:', response.content?.length);
          
          // Debug: Log the first few items to see the structure
          if (response.content && response.content.length > 0) {
            console.log('First MT message:', response.content[0]);
            console.log('isInput type:', typeof response.content[0].isInput, 'value:', response.content[0].isInput);
            console.log('isOutput type:', typeof response.content[0].isOutput, 'value:', response.content[0].isOutput);
            
            // Test the condition logic
            const isInputTruthy = this.isTruthyValue(response.content[0].isInput);
            const isOutputTruthy = this.isTruthyValue(response.content[0].isOutput);
            console.log('isInputTruthy:', isInputTruthy);
            console.log('isOutputTruthy:', isOutputTruthy);
            
            // Log all messages to see the pattern
            response.content.forEach((msg, index) => {
              console.log(`Message ${index}: isInput=${msg.isInput} (${typeof msg.isInput}), isOutput=${msg.isOutput} (${typeof msg.isOutput})`);
            });
          }
          
          this.dataSource.data = response.content;
          this.table.renderRows();
          this.cdr.detectChanges(); // Force change detection
          console.log('Data source updated, total rows:', this.dataSource.data.length);
        },
        error: (error) => {
          console.error('Error loading MT data:', error);
          // You can add user notification here
          this.dataSource.data = [];
          this.table.renderRows();
          this.cdr.detectChanges(); // Force change detection
        }
      });
    }
  }

  loadDataMX(filter?: MessageFilter) {
    console.log('loadDataMX called with filter:', filter);
    let page = this.getPage();

    if (this.isMX) {
      console.log('Calling messageMxService.findAll');
      this.messageMxService.findAll(page, filter).subscribe({
        next: (response) => {
          console.log('MX data received:', response.content);
          console.log('Total MX messages:', response.content?.length);
          
          // Debug: Log the first few items to see the structure
          if (response.content && response.content.length > 0) {
            console.log('First MX message:', response.content[0]);
            console.log('isInput type:', typeof response.content[0].isInput, 'value:', response.content[0].isInput);
            console.log('isOutput type:', typeof response.content[0].isOutput, 'value:', response.content[0].isOutput);
            
            // Test the condition logic
            const isInputTruthy = this.isTruthyValue(response.content[0].isInput);
            const isOutputTruthy = this.isTruthyValue(response.content[0].isOutput);
            console.log('isInputTruthy:', isInputTruthy);
            console.log('isOutputTruthy:', isOutputTruthy);
            
            // Log all messages to see the pattern
            response.content.forEach((msg, index) => {
              console.log(`Message ${index}: isInput=${msg.isInput} (${typeof msg.isInput}), isOutput=${msg.isOutput} (${typeof msg.isOutput})`);
            });
          }
          
          this.dataSource.data = response.content;
          this.table.renderRows();
          this.cdr.detectChanges(); // Force change detection
          console.log('Data source updated, total rows:', this.dataSource.data.length);
        },
        error: (error) => {
          console.error('Error loading MX data:', error);
          // You can add user notification here
          this.dataSource.data = [];
          this.table.renderRows();
          this.cdr.detectChanges(); // Force change detection
        }
      });
    }
  }

  getPage(): any {
    let page = {
      page: this.paginator ? this.paginator.pageIndex : 0,
      size: this.paginator ? this.paginator.pageSize : 10,
    };
    return page;
  }

  ngAfterViewInit(): void {
    console.log('MessagesComponent ngAfterViewInit called');
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    
    // Get the type from the parent route data
    const parentRoute = this.route.parent;
    if (parentRoute) {
      parentRoute.data.subscribe(data => {
        console.log('Parent route data in ngAfterViewInit:', data);
        const type = data['type'];
        console.log('Type in ngAfterViewInit:', type);
        if (type === 'mt') {
          console.log('Loading MT data in ngAfterViewInit');
          this.loadDataMT();
        } else if (type === 'mx') {
          console.log('Loading MX data in ngAfterViewInit');
          this.loadDataMX();
        }
      });
    }
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const formData = new FormData();
      formData.append('thumbnail', file);
      if (this.isMT) {
        this.saveMTMessageFromFile(file);
      } else if (this.isMX) {
        this.saveMXMessageFromFile(file);
      }
    }
  }

  saveMTMessageFromFile(file: File) {
    this.messageMtService.saveMessageSFTP(file).subscribe(response => {
      console.log('response', response);
    });
    this.messageMtService.saveMTMessagefromFile(file).subscribe(response => {
      this.loadDataMT();
    });
  }

  saveMXMessageFromFile(file: File) {
    this.messageMtService.saveMessageSFTP(file).subscribe(response => {
      console.log('response', response);
    });
    this.messageMxService.saveMxMessagefromFile(file).subscribe(response => {
      this.loadDataMX();
    });
  }

  isTruthyValue(value: any): boolean {
    return value === true || value === 'true';
  }
}
