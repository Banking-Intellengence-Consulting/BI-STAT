import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import {
    FormBuilder,
    FormControl,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
} from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { Chart, registerables } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';

import { KeycloakService } from 'app/core/auth/keycloak.service';
import { LogService } from 'app/shared/services/log.service';
import { UserManagementService } from 'app/shared/services/user-management.service';
import 'chartjs-adapter-date-fns';
import Swal from 'sweetalert2';
Chart.register(...registerables);
Chart.register(ChartDataLabels);

declare module 'jspdf' {
    interface jsPDF {
        lastAutoTable: any;
    }
}

// Add interfaces at the top of the file
interface LogEntry {
    categoryName: string;
    username?: string;
    timestamp?: string;
    start?: number;
    lastAccess?: number;
    action?: string;
    details?: string;
    ipAddress?: string;
}

interface CategoryLogs {
    [key: string]: LogEntry[];
}

@Component({
    selector: 'app-export-report-dialog',
    standalone: true,
    templateUrl: './export-report-dialog.component.html',
    styleUrls: ['./export-report-dialog.component.css'],
    imports: [
        CommonModule,
        MatButtonModule,
        MatCheckboxModule,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatDatepickerModule,
        MatAutocompleteModule,
        MatSelectModule,
    ],
})
export class ExportReportDialogComponent implements OnInit {
    filters: { [key: string]: boolean } = {};
    users: string[] = [];
    sessions: any[] = [];
    selectedUser: string = '';
    filteredUsers: Observable<string[]>;
    userControl = new FormControl();
    userFilterCtrl = new FormControl();
    detailedLogs: boolean = false;
    dateRangeForm: FormGroup;
    selectedColumns: any = {
        timestamp: true,
        action: true,
        details: true,
        actor: true,
        ipAddress: false,
        start: true,
        lastAccess: false,
        timeActive: true,
    };
    categories = [
        { id: 'user', name: 'User' },
        { id: 'system', name: 'System' },
        { id: 'network', name: 'Network' },
        { id: 'permission', name: 'permission' },
    ];

    constructor(
        private readonly dialogRef: MatDialogRef<ExportReportDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public logs: any[],
        private readonly fb: FormBuilder,
        private readonly logService: LogService,
        private readonly userManagementService: UserManagementService,
        private readonly keyclockService: KeycloakService
    ) {
        this.dateRangeForm = this.fb.group({
            start: [null],
            end: [null],
        });

        this.filteredUsers = this.userFilterCtrl.valueChanges.pipe(
            startWith(''),
            map((value) => this._filter(value))
        );
    }

    ngOnInit(): void {
        this.fetchUsers();

        // Load filters from local storage
        const savedFilters = JSON.parse(
            localStorage.getItem('exportReportFilters') || '{}'
        );
        this.selectedUser = savedFilters.selectedUser || '';
        this.detailedLogs = savedFilters.detailedLogs || false;
        this.dateRangeForm.setValue({
            start: savedFilters.startDate || null,
            end: savedFilters.endDate || null,
        });
        this.selectedColumns = savedFilters.selectedColumns || {
            timestamp: true,
            action: true,
            details: true,
            actor: true,
            ipAddress: false,
            start: true,
            lastAccess: false,
            timeActive: true,
        };
        this.filters = savedFilters.filters || {};

        // Fetch sessions for the initially selected user
        this.fetchSessionsForUser(this.selectedUser);

        // Listen for changes in the selected user
        this.userControl.valueChanges.subscribe((username: string) => {
            this.selectedUser = username;
            this.fetchSessionsForUser(username);
        });
    }

    generateReportForSelectedUser(): void {
        const startDate = this.dateRangeForm.value.start
            ? new Date(this.dateRangeForm.value.start)
            : null;
        const endDate = this.dateRangeForm.value.end
            ? new Date(this.dateRangeForm.value.end)
            : null;

        if (!startDate || !endDate) {
            Swal.fire({
                icon: 'warning',
                title: 'Missing Date Range',
                text: 'Please select a date range.',
            });
            return;
        }

        const today = new Date();

        if (
            startDate.setHours(0, 0, 0, 0) > today.setHours(23, 59, 59, 999) ||
            endDate.setHours(0, 0, 0, 0) > today.setHours(23, 59, 59, 999)
        ) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid Date Range',
                text: 'Date range cannot exceed today.',
            });
            return;
        }

        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);

        const isCategorySelected = Object.values(this.filters).some(
            (value) => value
        );
        if (!isCategorySelected) {
            Swal.fire({
                icon: 'info',
                title: 'No Category Selected',
                text: 'Please select at least one category.',
            });
            return;
        }

        // Save filters to local storage
        localStorage.setItem(
            'exportReportFilters',
            JSON.stringify({
                selectedUser: this.selectedUser,
                detailedLogs: this.detailedLogs,
                startDate: this.dateRangeForm.value.start,
                endDate: this.dateRangeForm.value.end,
                selectedColumns: this.selectedColumns,
                filters: this.filters,
            })
        );

        // Filter logs based on selected user or show all logs if no user is selected
        const userLogs =
            this.selectedUser === 'All Users'
                ? this.logs
                : this.logs.filter((log) => log.username === this.selectedUser);

        this.generateReport(userLogs, this.selectedUser || 'All Users');
    }

    fetchUsers(): void {
        this.userManagementService.getUsers().then((users) => {
            this.users = users.map((user: any) => user.email);
            this.userFilterCtrl.setValue('');
        });
    }

    fetchCategories(): void {
        this.logService.getLogsCategories().subscribe((categories) => {
            this.categories = categories;
            this.categories.forEach((category) => {
                this.filters[category.id] = false;
            });
        });
    }

    private _filter(value: string): string[] {
        const filterValue = value.toLowerCase();
        return this.users.filter((user) =>
            user.toLowerCase().includes(filterValue)
        );
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    private timeActiveToSeconds(timeActive: string): number {
        const timeParts = timeActive.split(' ');
        let seconds = 0;

        timeParts.forEach((part) => {
            if (part.endsWith('h')) {
                seconds += parseInt(part) * 3600;
            } else if (part.endsWith('m')) {
                seconds += parseInt(part) * 60;
            } else if (part.endsWith('s')) {
                seconds += parseInt(part);
            }
        });

        return seconds;
    }

    private secondsToTimeActive(seconds: number): string {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;

        return `${h}h ${m}m ${s}s`;
    }

    private generateReport(logs: LogEntry[], username: string): void {
        const doc = new jsPDF();
        const primaryColor = '#000';
        const secondaryColor = '#666';
        const accentColor = '#2196F3';
        const selectedFields = Object.keys(this.selectedColumns).filter(
            (key) => this.selectedColumns[key]
        );

        // Helper function to add styled text
        const addStyledText = (
            text: string,
            x: number,
            y: number,
            options: any = {}
        ) => {
            const {
                fontSize = 12,
                fontStyle = 'normal',
                color = primaryColor,
                align = 'left',
            } = options;
            doc.setFont('times', fontStyle);
            doc.setFontSize(fontSize);
            doc.setTextColor(color);
            doc.text(text, x, y, { align });
        };

        // Helper function to add a horizontal line
        const addHorizontalLine = (y: number) => {
            doc.setDrawColor(secondaryColor);
            doc.line(14, y, 200, y);
        };

        // Helper function to add a section header
        const addSectionHeader = (text: string, y: number) => {
            addStyledText(text, 14, y, {
                fontSize: 16,
                fontStyle: 'bold',
                color: accentColor,
            });
            addHorizontalLine(y + 2);
            return y + 10;
        };

        let startY = 20;

        // Cover Page
        doc.setFont('times', 'bold');
        doc.setTextColor(accentColor);
        doc.setFontSize(24);
        doc.text('User Activity & System Logs Report', 14, startY);
        startY += 20;

        addStyledText(
            `Generated on: ${new Date().toLocaleString()}`,
            14,
            startY
        );
        startY += 10;
        addStyledText(`Generated by: ${username}`, 14, startY);
        startY += 10;
        addStyledText(
            `Report Period: ${this.dateRangeForm.value.start ? new Date(this.dateRangeForm.value.start).toLocaleString() : 'N/A'} to ${this.dateRangeForm.value.end ? new Date(this.dateRangeForm.value.end).toLocaleString() : 'N/A'}`,
            14,
            startY
        );
        doc.addPage();
        startY = 20;

        // Table of Contents
        startY = addSectionHeader('Table of Contents', startY);
        const sections = [
            'Executive Summary',
            'User Activity Overview',
            'Session Management',
            'Detailed Log Analysis',
            'Security & Compliance',
            'Recommendations',
        ];

        sections.forEach((section, index) => {
            addStyledText(`${index + 1}. ${section}`, 14, startY);
            startY += 10;
        });
        doc.addPage();
        startY = 20;

        // Executive Summary
        startY = addSectionHeader('1. Executive Summary', startY);

        // Calculate statistics
        const totalLogs = logs.length;
        const userLogs = logs.filter(
            (log) => log.categoryName === 'user'
        ).length;
        const systemLogs = logs.filter(
            (log) => log.categoryName === 'system'
        ).length;
        const networkLogs = logs.filter(
            (log) => log.categoryName === 'network'
        ).length;
        const permissionLogs = logs.filter(
            (log) => log.categoryName === 'permission'
        ).length;

        const stats = [
            { label: 'Total Logs', value: totalLogs },
            { label: 'User Activities', value: userLogs },
            { label: 'System Events', value: systemLogs },
            { label: 'Network Activities', value: networkLogs },
            { label: 'Permission Changes', value: permissionLogs },
        ];

        // Add statistics table
        autoTable(doc, {
            head: [['Metric', 'Count']],
            body: stats.map((stat) => [stat.label, stat.value.toString()]),
            startY: startY,
            theme: 'grid',
            headStyles: { fillColor: accentColor },
            styles: { fontSize: 10 },
        });
        startY = doc.lastAutoTable.finalY + 10;

        // Add key findings
        addStyledText('Key Findings:', 14, startY, {
            fontSize: 14,
            fontStyle: 'bold',
        });
        startY += 10;
        const findings = [
            `Most active category: ${this.getMostActiveCategory(logs)}`,
            `Total unique users: ${this.getUniqueUsers(logs).length}`,
            `Average session duration: ${this.getAverageSessionDuration(logs)}`,
        ];

        findings.forEach((finding) => {
            addStyledText('• ' + finding, 14, startY);
            startY += 8;
        });
        doc.addPage();
        startY = 20;

        // User Activity Overview
        startY = addSectionHeader('2. User Activity Overview', startY);

        // Add user activity chart
        const userActivityData = this.getUserActivityData(logs);
        autoTable(doc, {
            head: [['User', 'Activities', 'Last Active']],
            body: userActivityData,
            startY: startY,
            theme: 'striped',
            headStyles: { fillColor: accentColor },
        });
        startY = doc.lastAutoTable.finalY + 10;

        // Session Management
        startY = addSectionHeader('3. Session Management', startY);

        if (this.sessions.length > 0) {
            const sessionData = this.sessions.map((session) => [
                session.username || 'N/A',
                session.ipAddress || 'N/A',
                new Date(session.start).toLocaleString(),
                new Date(session.lastAccess).toLocaleString(),
                this.millisecondsToTime(session.lastAccess - session.start),
            ]);

            autoTable(doc, {
                head: [
                    [
                        'User',
                        'IP Address',
                        'Start Time',
                        'Last Access',
                        'Duration',
                    ],
                ],
                body: sessionData,
                startY: startY,
                theme: 'grid',
                headStyles: { fillColor: accentColor },
            });
        } else {
            addStyledText(
                'No active sessions found during the selected period.',
                14,
                startY
            );
        }
        doc.addPage();
        startY = 20;

        // Detailed Log Analysis
        startY = addSectionHeader('4. Detailed Log Analysis', startY);

        // Filter logs by selected categories
        const selectedCategories = Object.keys(this.filters).filter(
            (category) => this.filters[category]
        );
        const filteredLogs = logs.filter((log) =>
            selectedCategories.includes(log.categoryName)
        );

        // Group logs by category
        const logsByCategory = filteredLogs.reduce((acc: CategoryLogs, log) => {
            const category = log.categoryName || 'Uncategorized';
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(log);
            return acc;
        }, {});

        // Generate tables for each category
        Object.entries(logsByCategory).forEach(([category, categoryLogs]) => {
            if (startY + 30 > doc.internal.pageSize.height) {
                doc.addPage();
                startY = 20;
            }

            addStyledText(`Category: ${category}`, 14, startY, {
                fontSize: 16,
                fontStyle: 'bold',
            });
            startY += 10;
            addStyledText(`Total Logs: ${categoryLogs.length}`, 14, startY);
            startY += 10;

            const tableData = categoryLogs.map((log) => {
                const timestamp = log.timestamp
                    ? new Date(log.timestamp).toLocaleString()
                    : 'N/A';
                const start = log.start
                    ? new Date(log.start).toLocaleString()
                    : 'N/A';
                const lastAccess = log.lastAccess
                    ? new Date(log.lastAccess).toLocaleString()
                    : 'N/A';
                const duration =
                    log.lastAccess && log.start
                        ? this.millisecondsToTime(log.lastAccess - log.start)
                        : 'N/A';

                return selectedFields.map((field) => {
                    switch (field) {
                        case 'timestamp':
                            return timestamp;
                        case 'start':
                            return start;
                        case 'lastAccess':
                            return lastAccess;
                        case 'timeActive':
                            return duration;
                        case 'actor':
                            return this.selectedUser === 'All Users'
                                ? log.username || 'N/A'
                                : log[field] || 'N/A';
                        default:
                            return log[field] || 'N/A';
                    }
                });
            });

            autoTable(doc, {
                head: [selectedFields],
                body: tableData,
                startY: startY,
                theme: 'striped',
                headStyles: { fillColor: accentColor },
                columnStyles: {
                    action: { cellWidth: 50, fontStyle: 'bold' },
                    details: { cellWidth: 70 },
                },
            });
            startY = doc.lastAutoTable.finalY + 10;
        });

        // Recommendations
        startY = addSectionHeader('5. Recommendations', startY);
        const recommendations = [
            'Review and analyze unusual activity patterns',
            'Monitor high-risk user activities',
            'Implement additional security measures for critical operations',
            'Regularly update access permissions based on user roles',
            'Schedule periodic security audits',
        ];

        recommendations.forEach((rec, index) => {
            addStyledText(`${index + 1}. ${rec}`, 14, startY);
            startY += 10;
        });

        // Save the report
        doc.save(
            `Activity_Report_${username}_${new Date().toISOString().split('T')[0]}.pdf`
        );
    }

    // Helper methods for statistics
    private getMostActiveCategory(logs: LogEntry[]): string {
        const categoryCounts = logs.reduce(
            (acc: { [key: string]: number }, log) => {
                acc[log.categoryName] = (acc[log.categoryName] || 0) + 1;
                return acc;
            },
            {}
        );

        const entries = Object.entries(categoryCounts);
        if (entries.length === 0) return 'No categories found';

        return entries.sort((a, b) => b[1] - a[1])[0][0];
    }

    private getUniqueUsers(logs: LogEntry[]): string[] {
        return Array.from(
            new Set(logs.map((log) => log.username).filter(Boolean))
        );
    }

    private getAverageSessionDuration(logs: LogEntry[]): string {
        const sessions = logs.filter((log) => log.start && log.lastAccess);
        if (sessions.length === 0) return 'N/A';

        const totalDuration = sessions.reduce(
            (sum: number, log) =>
                sum + ((log.lastAccess || 0) - (log.start || 0)),
            0
        );
        const averageMs = totalDuration / sessions.length;

        return this.millisecondsToTime(averageMs);
    }

    private getUserActivityData(logs: LogEntry[]): [string, string, string][] {
        interface UserActivity {
            count: number;
            lastActive: Date;
        }

        const userActivity = logs.reduce(
            (acc: { [key: string]: UserActivity }, log) => {
                if (!log.username) return acc;
                if (!acc[log.username]) {
                    acc[log.username] = {
                        count: 0,
                        lastActive: new Date(0),
                    };
                }
                acc[log.username].count++;
                const logDate = new Date(log.timestamp || 0);
                if (logDate > acc[log.username].lastActive) {
                    acc[log.username].lastActive = logDate;
                }
                return acc;
            },
            {}
        );

        return Object.entries(userActivity).map(
            ([username, data]): [string, string, string] => [
                username,
                data.count.toString(),
                data.lastActive.toLocaleString(),
            ]
        );
    }

    private getUsersFromLogs(logs: any[]): string[] {
        const users = new Set<string>();
        logs.forEach((log) => users.add(log.username));
        return Array.from(users);
    }
    private fetchSessionsForUser(username: string): void {
        if (!username || username === 'All Users') {
            this.sessions = []; // Clear sessions if "All Users" is selected
            return;
        }

        this.keyclockService.getSessionsByUsername(username).subscribe(
            (sessions: any) => {
                this.sessions = sessions;
                console.log(
                    'Fetched Sessions for User:',
                    username,
                    this.sessions
                );
            },
            (error) => {
                console.error(
                    'Error fetching sessions for user:',
                    username,
                    error
                );
                this.sessions = []; // Clear sessions on error
            }
        );
    }
    private millisecondsToTime(ms: number): string {
        const seconds = Math.floor((ms / 1000) % 60);
        const minutes = Math.floor((ms / (1000 * 60)) % 60);
        const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);

        return `${hours}h ${minutes}m ${seconds}s`;
    }
}
