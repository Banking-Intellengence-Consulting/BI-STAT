import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { MessageDialogComponent } from 'app/shared/components/message-dialog/message-dialog.component';
import { MessagePrintingDialogComponent } from 'app/shared/components/message-printing-dialog/message-printing-dialog';
import { MxMessageService, MxMessage } from 'app/shared/services/mx-message.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-mx-modification',
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    ReactiveFormsModule,
    MatTooltipModule,
    MatDialogModule,
    CdkScrollable,
    MatIconModule,
    RouterLink,
    MatButtonModule,
  ],
  templateUrl: './mx-modification.component.html',
  styleUrl: './mx-modification.component.css'
})
export class MxModificationComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['creator', 'name', 'creationTime', 'status', 'message', 'actions'];
  dataSource: MatTableDataSource<MxMessage>;
  statusFilter = new FormControl('');
  searchControl = new FormControl('');
  statuses = ['All', 'PENDING', 'APPROVED', 'REJECTED'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private dialog: MatDialog,
    private mxMessageService: MxMessageService,
    private router: Router
  ) {
    this.dataSource = new MatTableDataSource<MxMessage>([]);
  }

  ngOnInit(): void {
    this.loadMessages();
    this.setupFilters();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  setupFilters() {
    // Setup search filter
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(value => {
        this.applyFilter(value);
      });

    // Setup status filter
    this.statusFilter.valueChanges
      .pipe(
        distinctUntilChanged()
      )
      .subscribe(value => {
        this.applyFilter(this.searchControl.value);
      });
  }

  applyFilter(filterValue: string) {
    this.dataSource.filterPredicate = (data: MxMessage, filter: string) => {
      const searchStr = filter.toLowerCase();
      const statusFilter = this.statusFilter.value;
      
      // Check if status filter is applied and matches
      if (statusFilter && statusFilter !== 'All' && data.status !== statusFilter) {
        return false;
      }

      // Search in name
      return data.name.toLowerCase().includes(searchStr);
    };

    this.dataSource.filter = filterValue || '';
  }

  // Load messages into the table
  loadMessages(): void {
    this.mxMessageService.getAllMxMessages().subscribe(
      (messages) => {
        // Filter messages by queue 'Modification' and sort by creation time
        const modificationMessages = messages
          .filter(message => message.queue === 'Modification')
          .sort((a, b) => new Date(b.creationTime).getTime() - new Date(a.creationTime).getTime());
        
        this.dataSource.data = modificationMessages;
        console.log('Messages loaded:', this.dataSource.data);
      },
      (error) => {
        console.error('Error loading messages:', error);
      }
    );
  }

  refreshData(): void {
    this.loadMessages();
  }

  openMessageDialog(message: any): void {
    console.log('Opening message dialog with message:', message);
    this.dialog.open(MessageDialogComponent, {
      width: '600px',
      data: { ...message, context: 'modify' },
      panelClass: 'message-dialog-container',
    });
  }

  openPrintDialog(message: any): void {
    const data = this.dialog.open(MessagePrintingDialogComponent, {
      width: '500px',
      data: message,
      panelClass: 'print-dialog',
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'APPROVED':
        return 'status-approved';
      case 'REJECTED':
        return 'status-rejected';
      case 'PENDING':
        return 'status-pending';
      default:
        return '';
    }
  }

  NavigateToModification(message: MxMessage): void {
    const identifier = message.name;
    this.router.navigate([`/message-processing/mx/message-stepper/${identifier}`], {
      queryParams: {
        mode: 'modify',
        content: message.content,
        header: message.header,
        id: message.id
      }
    });
  }
}
