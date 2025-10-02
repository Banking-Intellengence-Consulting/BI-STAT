import { Component, OnInit, ViewChild } from '@angular/core'; 
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
@Component({
  selector: 'app-home-viewer',
  standalone: true,
  imports: [
    CommonModule,
    MatPaginator,
    MatInputModule,
    MatFormFieldModule,
    FormsModule,
    MatTableModule,
    MatIconModule,
    RouterModule,
    MatButtonModule
  ],
  templateUrl: './home-viewer.component.html',
  styleUrls: ['./home-viewer.component.css']
})
export class HomeViewerComponent implements OnInit {
  @ViewChild(MatPaginator) paginator: MatPaginator | undefined;
  
  messages: { name: string, identifier: string }[] = [];
  displayedColumns: string[] = ['name', 'identifier'];
  dataSource: MatTableDataSource<{ name: string, identifier: string }> = new MatTableDataSource();
  searchValue: string = '';

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<{ [key: string]: string }>('/assets/ISO 20022 format json/home.json')
      .subscribe((data) => {
        this.messages = Object.keys(data).map(key => ({
          name: key,
          identifier: data[key]
        }));
        this.dataSource.data = this.messages;

        // Set paginator after data is loaded
        if (this.paginator) {
          this.dataSource.paginator = this.paginator;
        }
      });
  }

  goToMessage(message: { name: string, identifier: string }) {
    this.router.navigate(['/message-processing/mx/message-stepper', message.name]);
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }
}
