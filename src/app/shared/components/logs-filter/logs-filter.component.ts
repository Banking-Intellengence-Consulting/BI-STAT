import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { LogService } from 'app/shared/services/log.service';
import Swal from 'sweetalert2'; // Import SweetAlert2
import { UserManagementService } from '../../services/user-management.service';

@Component({
    selector: 'app-logs-filter',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatDatepickerModule,
        MatCardModule,
    ],
    templateUrl: './logs-filter.component.html',
    styleUrls: ['./logs-filter.component.css'],
})
export class LogsFilterComponent implements OnInit {
    users: any[] = [];
    categories: string[] = ['all', 'user', 'permissions', 'network'];
    selectedUsername: string = 'all';
    selectedCategory: string = 'all';
    startDate: string = '';
    endDate: string = '';
    today: Date = new Date();
    tomorrow: Date = new Date();

    constructor(
        private readonly logService: LogService,
        private readonly userManagementService: UserManagementService,
        private readonly dialogRef: MatDialogRef<LogsFilterComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.tomorrow.setDate(this.tomorrow.getDate() + 1);
    }

    ngOnInit() {
        this.userManagementService.getUsers().then((users) => {
            this.users = [{ username: 'all', email: 'all' }, ...users]; // Adding 'all' as a user option
        });

        // Load filters from local storage
        const savedFilters = JSON.parse(
            localStorage.getItem('logsFilters') || '{}'
        );
        this.selectedUsername = savedFilters.username || 'all';
        this.selectedCategory = savedFilters.category || 'all';
        this.startDate = savedFilters.startDate || '';
        this.endDate = savedFilters.endDate || '';
    }

    applyFilter() {
        // If either startDate or endDate is provided, both must be filled
        if (
            (this.startDate && !this.endDate) ||
            (!this.startDate && this.endDate)
        ) {
            Swal.fire({
                icon: 'error',
                title: 'Missing Dates',
                text: 'Both start date and end date are required if one is provided.',
            });
            return;
        }

        // Check if startDate is in the future
        if (
            this.startDate &&
            new Date(this.startDate).toDateString() ===
                this.tomorrow.toDateString()
        ) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid Start Date',
                text: 'Start date cannot be in the future.',
            });
            return;
        }

        // Check if endDate is in the future
        if (
            this.endDate &&
            new Date(this.endDate).toDateString() ===
                this.tomorrow.toDateString()
        ) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid End Date',
                text: 'End date cannot be in the future.',
            });
            return;
        }

        // Check if endDate is earlier than startDate
        if (
            this.startDate &&
            this.endDate &&
            new Date(this.endDate) < new Date(this.startDate)
        ) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid Date Range',
                text: 'End date cannot be earlier than start date.',
            });
            return;
        }

        // Set default values if not selected
        const username = this.selectedUsername || 'all';
        const category = this.selectedCategory || 'all';

        // Save filters to local storage
        localStorage.setItem(
            'logsFilters',
            JSON.stringify({
                username: username,
                category: category,
                startDate: this.startDate || '',
                endDate: this.endDate || '',
            })
        );

        this.dialogRef.close({
            username: username,
            category: category,
            startDate: this.startDate || null,
            endDate: this.endDate || null,
        });
    }

    closeDialog() {
        this.dialogRef.close();
    }
}
