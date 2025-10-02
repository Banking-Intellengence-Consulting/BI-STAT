import {
    AfterViewInit,
    ApplicationRef,
    ChangeDetectorRef,
    Component,
    inject,
    OnChanges,
    OnDestroy,
    SimpleChanges,
    ViewChild,
} from '@angular/core';

import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { ExportReportDialogComponent } from 'app/shared/components/export-report-dialog/export-report-dialog.component';
import { LogsFilterComponent } from 'app/shared/components/logs-filter/logs-filter.component';
import { MessageFilter } from 'app/shared/models/MessageFilter.model';
import { LogService } from 'app/shared/services/log.service';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import { first } from 'rxjs/operators';

@Component({
    selector: 'app-logs-activity',
    standalone: true,
    imports: [
        DatePipe,
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        CdkScrollable,
        NgApexchartsModule,
    ],
    templateUrl: './logs-activity.component.html',
    styleUrls: ['./logs-activity.component.css'],
})
export class LogsActivityComponent implements AfterViewInit, OnDestroy, OnChanges {
    @ViewChild(MatMenuTrigger) menuTrigger: MatMenuTrigger;
    logs: any[] = [];
    displayedLogs: any[] = [];
    searchQuery: string = '';
    selectedCategory: string = 'all';
    readonly dialog = inject(MatDialog);
    messageFilter: MessageFilter = new MessageFilter();
    loading: boolean = false;
    currentPage: number = 1;
    itemsPerPage: number = 5;
    totalLogs: number = 0;
    intervalId: any;
    startPage: number = 1;
    endPage: number = 0;
    viewMode: 'timeline' | 'table' | 'charts' = 'timeline';
    timePeriod: 'day' | 'week' | 'month' = 'day';
    chartLayout: 'row' | 'col' = 'row';
    fileHistory: any[] = [];
    fileStats: any;
    currentStats: any;

    private readonly API_BASE_URL = 'http://localhost:5000/api';

    // Chart options
    loginLogoutChartOptions: ApexOptions = {
        series: [
            { name: 'Logins', data: [] },
            { name: 'Logouts', data: [] },
        ],
        chart: {
            type: 'bar',
            height: 350,
            stacked: true,
            toolbar: {
                show: true,
            },
            zoom: {
                enabled: true,
            },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '55%',
                borderRadius: 4,
            },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            show: true,
            width: 2,
            colors: ['transparent'],
        },
        xaxis: {
            categories: [],
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        yaxis: {
            title: {
                text: 'Count',
                style: {
                    color: '#6b7280',
                },
            },
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        fill: {
            opacity: 1,
        },
        colors: ['#3b82f6', '#1d4ed8'], // Primary blue and darker blue
        legend: {
            position: 'top',
            horizontalAlign: 'right',
            labels: {
                colors: '#6b7280',
            },
        },
        tooltip: {
            y: {
                formatter: function (val) {
                    return val + ' activities';
                },
            },
        },
    };

    userActivityChartOptions: ApexOptions = {
        series: [],
        chart: {
            type: 'donut',
            height: 350,
            toolbar: {
                show: true,
            },
        },
        labels: [],
        colors: [
            '#3b82f6', // Primary blue
            '#60a5fa', // Lighter blue
            '#93c5fd', // Very light blue
            '#1d4ed8', // Dark blue
            '#1e40af', // Darker blue
            '#1e3a8a', // Deep blue
            '#2563eb', // Bright blue
            '#1e88e5', // Electric blue
        ],
        legend: {
            position: 'bottom',
            horizontalAlign: 'center',
            labels: {
                colors: '#6b7280',
            },
        },
        plotOptions: {
            pie: {
                donut: {
                    size: '65%',
                    labels: {
                        show: true,
                        name: {
                            show: true,
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#6b7280',
                        },
                        value: {
                            show: true,
                            fontSize: '16px',
                            fontWeight: 600,
                            color: '#111827',
                            formatter: function (val) {
                                return val + ' activities';
                            },
                        },
                        total: {
                            show: true,
                            label: 'Total',
                            fontSize: '16px',
                            fontWeight: 600,
                            color: '#111827',
                            formatter: function (w) {
                                return (
                                    w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0) + ' activities'
                                );
                            },
                        },
                    },
                },
            },
        },
        responsive: [
            {
                breakpoint: 480,
                options: {
                    chart: {
                        width: 200,
                    },
                    legend: {
                        position: 'bottom',
                    },
                },
            },
        ],
    };

    timeDistributionChartOptions: ApexOptions = {
        series: [
            {
                name: 'Activities',
                data: [],
            },
        ],
        chart: {
            type: 'area',
            height: 350,
            toolbar: {
                show: true,
                tools: {
                    download: true,
                    selection: true,
                    zoom: true,
                    zoomin: true,
                    zoomout: true,
                    pan: true,
                    reset: true,
                },
                autoSelected: 'zoom',
            },
            zoom: {
                enabled: true,
                type: 'x',
                autoScaleYaxis: true,
                zoomedArea: {
                    fill: {
                        color: '#90CAF9',
                        opacity: 0.4,
                    },
                    stroke: {
                        color: '#0D47A1',
                        opacity: 0.4,
                        width: 1,
                    },
                },
            },
            events: {
                beforeZoom: function (chartContext, { xaxis }) {
                    return {
                        xaxis: {
                            min: xaxis.min,
                            max: xaxis.max,
                        },
                    };
                },
                beforeResetZoom: function (chartContext) {
                    return {
                        xaxis: {
                            min: undefined,
                            max: undefined,
                        },
                    };
                },
            },
            selection: {
                enabled: true,
                type: 'x',
                fill: {
                    color: '#90CAF9',
                    opacity: 0.4,
                },
                stroke: {
                    color: '#0D47A1',
                    opacity: 0.4,
                    width: 1,
                },
            },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            curve: 'smooth',
            width: 2,
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.7,
                opacityTo: 0.3,
                stops: [0, 90, 100],
            },
        },
        xaxis: {
            type: 'category',
            categories: [],
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
            tooltip: {
                enabled: false,
            },
        },
        yaxis: {
            title: {
                text: 'Count',
                style: {
                    color: '#6b7280',
                },
            },
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        tooltip: {
            y: {
                formatter: function (val) {
                    return val + ' activities';
                },
            },
        },
        grid: {
            borderColor: '#e5e7eb',
            strokeDashArray: 4,
            xaxis: {
                lines: {
                    show: true,
                },
            },
            yaxis: {
                lines: {
                    show: true,
                },
            },
        },
    };

    activityDistributionChartOptions: ApexOptions = {
        series: [
            {
                name: 'Activities',
                data: [],
            },
        ],
        chart: {
            type: 'bar',
            height: 350,
            toolbar: {
                show: true,
                tools: {
                    download: true,
                    selection: true,
                    zoom: true,
                    zoomin: true,
                    zoomout: true,
                    pan: true,
                    reset: true,
                },
            },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '55%',
                borderRadius: 4,
            },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            show: true,
            width: 2,
            colors: ['transparent'],
        },
        xaxis: {
            categories: [],
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        yaxis: {
            title: {
                text: 'Count',
                style: {
                    color: '#6b7280',
                },
            },
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        fill: {
            opacity: 1,
            type: 'gradient',
            gradient: {
                shade: 'light',
                type: 'vertical',
                shadeIntensity: 0.25,
                gradientToColors: undefined,
                inverseColors: true,
                opacityFrom: 0.85,
                opacityTo: 0.85,
                stops: [50, 0, 100],
            },
        },
        colors: ['#3b82f6'],
        tooltip: {
            y: {
                formatter: function (val) {
                    return val + ' activities';
                },
            },
        },
    };

    messageStatsMTChartOptions: ApexOptions = {
        series: [
            {
                name: 'Incoming',
                data: [],
            },
            {
                name: 'Outgoing',
                data: [],
            },
            {
                name: 'Converted',
                data: [],
            },
            // {
            //     name: 'Failed',
            //     data: [],
            // },
        ],
        chart: {
            type: 'bar',
            height: 350,
            stacked: false,
            toolbar: {
                show: true,
            },
            zoom: {
                enabled: true,
            },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '55%',
                borderRadius: 4,
            },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            show: true,
            width: 2,
            colors: ['transparent'],
        },
        xaxis: {
            categories: [],
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        yaxis: {
            title: {
                text: 'Count',
                style: {
                    color: '#6b7280',
                },
            },
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        fill: {
            opacity: 1,
        },
        colors: ['#3b82f6', '#10b981', '#8b5cf6', '#ef4444'], // Blue, Green, Purple, Red
        legend: {
            position: 'top',
            horizontalAlign: 'right',
            labels: {
                colors: '#6b7280',
            },
        },
        tooltip: {
            y: {
                formatter: function (val) {
                    return val + ' messages';
                },
            },
        },
    };

    messageStatsMXChartOptions: ApexOptions = {
        series: [
            {
                name: 'Incoming',
                data: [],
            },
            {
                name: 'Outgoing',
                data: [],
            },
            {
                name: 'Converted',
                data: [],
            },
            // {
            //     name: 'Failed',
            //     data: [],
            // },
        ],
        chart: {
            type: 'bar',
            height: 350,
            stacked: false,
            toolbar: {
                show: true,
            },
            zoom: {
                enabled: true,
            },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '55%',
                borderRadius: 4,
            },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            show: true,
            width: 2,
            colors: ['transparent'],
        },
        xaxis: {
            categories: [],
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        yaxis: {
            title: {
                text: 'Count',
                style: {
                    color: '#6b7280',
                },
            },
            labels: {
                style: {
                    colors: '#6b7280',
                },
            },
        },
        fill: {
            opacity: 1,
        },
        colors: ['#3b82f6', '#10b981', '#8b5cf6', '#ef4444'], // Blue, Green, Purple, Red
        legend: {
            position: 'top',
            horizontalAlign: 'right',
            labels: {
                colors: '#6b7280',
            },
        },
        tooltip: {
            y: {
                formatter: function (val) {
                    return val + ' messages';
                },
            },
        },
    };

    constructor(
        private readonly logService: LogService,
        private readonly applicationRef: ApplicationRef,
        private readonly cdr: ChangeDetectorRef,
        private readonly http: HttpClient
    ) {}

    ngOnInit() {
        this.fetchLogs();
        this.fetchFileHistory();
        this.fetchFileStats();

        this.applicationRef.isStable.pipe(first((isStable) => isStable)).subscribe(() => {
            this.intervalId = setInterval(() => {
                this.fetchLogs();
                this.fetchFileHistory();
                this.fetchFileStats();
                console.log('Data updated');
            }, 30000); // 30 seconds in milliseconds
        });
    }

    ngAfterViewInit() {
        console.log('LogsActivityComponent initialized');
        this.prepareChartData();
    }

    ngOnDestroy() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }

    fetchLogs(): void {
        this.loading = true;
        this.logService.getLogs().subscribe(
            (data) => {
                this.logs = data;
                this.totalLogs = this.logs.length;
                this.updateDisplayedLogs();
                this.loading = false;
                this.cdr.detectChanges();
                this.prepareChartData();
            },
            (error) => {
                this.loading = false;
                console.error('Error fetching logs:', error);
            }
        );
    }

    fetchFileHistory(): void {
        this.http.get<any[]>(`${this.API_BASE_URL}/sftp/files/history`).subscribe({
            next: (history) => {
                this.fileHistory = history;
                this.prepareChartData();
            },
            error: (error) => {
                console.error('Error fetching file history:', error);
            },
        });
    }

    fetchFileStats(): void {
        this.http.get<any>(`${this.API_BASE_URL}/sftp/file-stats`).subscribe({
            next: (response) => {
                this.fileStats = response.stats;
                this.currentStats = response.current_stats;
                this.updateCharts(response);
            },
            error: (error) => {
                console.error('Error fetching file statistics:', error);
            },
        });
    }

    updateDisplayedLogs(): void {
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        this.displayedLogs = this.logs.slice(startIndex, endIndex);
    }

    onSearch(): void {
        if (this.searchQuery) {
            this.logService.searchLogsByAction(this.searchQuery).subscribe((data) => {
                this.logs = data;
                this.totalLogs = this.logs.length;
                this.currentPage = 1;
                this.updateDisplayedLogs();
            });
        } else {
            this.fetchLogs();
        }
    }

    filterByCategory(category: string): void {
        this.selectedCategory = category;
        if (category === 'all') {
            this.fetchLogs();
        } else {
            this.logService.searchLogsByCategory(category).subscribe((data) => {
                this.logs = data;
                this.totalLogs = this.logs.length;
                this.currentPage = 1;
                this.updateDisplayedLogs();
            });
        }
    }

    openGenerateReport() {
        const dialogRef = this.dialog.open(ExportReportDialogComponent, {
            width: '600px',
            data: this.logs,
        });

        dialogRef.afterClosed().subscribe(() => {
            this.menuTrigger?.focus();
        });
    }

    getTotalPages(): number {
        return Math.ceil(this.totalLogs / this.itemsPerPage);
    }

    goToPage(page: number): void {
        if (page >= 1 && page <= this.getTotalPages()) {
            this.currentPage = page;
            this.fetchLogs();
        }
    }

    getDisplayedPages(): number[] {
        const totalPages = this.getTotalPages();
        const maxPagesToShow = 5;
        let startPage = Math.max(2, this.currentPage - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(totalPages - 1, startPage + maxPagesToShow - 1);

        if (endPage - startPage < maxPagesToShow - 1) {
            startPage = Math.max(2, endPage - maxPagesToShow + 1);
        }

        const pages: number[] = [];
        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }
        return pages;
    }

    openFilterDialog(): void {
        const dialogRef = this.dialog.open(LogsFilterComponent, {
            width: '400px',
        });

        dialogRef.afterClosed().subscribe((filterData) => {
            if (filterData) {
                const username = filterData.username === 'all' ? 'all' : filterData.username;
                const category = filterData.category === 'all' ? 'all' : filterData.category;
                this.filterLogs(username, category, filterData.startDate, filterData.endDate);
            }
        });
    }

    filterLogs(username: string, category: string, startDate: string, endDate: string): void {
        if (category === 'all') {
            this.logService.getLogs().subscribe((logs) => {
                this.applyFilters(logs, username, startDate, endDate);
            });
        } else {
            this.logService.searchLogsByCategory(category).subscribe((logs) => {
                this.applyFilters(logs, username, startDate, endDate);
            });
        }
    }

    convertToDate(timestamp: string): Date {
        const formattedTimestamp = timestamp.replace(' ', 'T').split('.')[0] + 'Z'; // ISO 8601 format
        return new Date(formattedTimestamp);
    }

    applyFilters(logs: any[], username: string, startDate: string, endDate: string): void {
        let filteredLogs = logs.filter((log) => username === 'all' || log.username === username);
        if (startDate && endDate) {
            const start = new Date(startDate).setHours(0, 0, 0, 0);
            const end = new Date(endDate).setHours(23, 59, 59, 999);

            filteredLogs = filteredLogs.filter((log) => {
                const logDate = this.convertToDate(log.timestamp).getTime();
                return logDate >= start && logDate <= end;
            });
        }

        this.logs = filteredLogs;

        this.totalLogs = this.logs.length;
        this.currentPage = 1;
        this.updateDisplayedLogs();
        this.prepareChartData();
    }

    fetchLogsBetweenDates(startDate: string, endDate: string): void {
        this.logService.getLogs().subscribe((data) => {
            const filteredLogs = data.filter((log) => {
                const logDate = new Date(log.timestamp).getTime();
                const start = new Date(startDate).getTime();
                const end = new Date(endDate).getTime();
                return logDate >= start && logDate <= end;
            });

            this.logs = filteredLogs;

            this.totalLogs = this.logs.length;
            this.currentPage = 1;
            this.updateDisplayedLogs();
        });
    }

    onPageSizeChange(): void {
        this.currentPage = 1;
        this.updateDisplayedLogs();
    }

    private prepareChartData(): void {
        if (!this.logs || this.logs.length === 0) {
            return;
        }

        this.prepareLoginLogoutData();
        this.prepareUserActivityData();
        this.prepareTimeDistributionData();
        this.prepareActivityDistributionData();
        this.prepareMessageStatisticsData();
    }

    private prepareLoginLogoutData(): void {
        const loginData: number[] = [];
        const logoutData: number[] = [];
        const categories: string[] = [];

        // Group logs by date
        const groupedLogs = this.logs.reduce(
            (acc, log) => {
                const date = new Date(log.timestamp).toLocaleDateString();
                if (!acc[date]) {
                    acc[date] = { login: 0, logout: 0 };
                }
                if (log.action.toLowerCase().includes('login')) {
                    acc[date].login++;
                } else if (log.action.toLowerCase().includes('logout')) {
                    acc[date].logout++;
                }
                return acc;
            },
            {} as { [key: string]: { login: number; logout: number } }
        );

        // Prepare data for chart
        Object.entries(groupedLogs).forEach(([date, counts]: [string, { login: number; logout: number }]) => {
            categories.push(date);
            loginData.push(counts.login);
            logoutData.push(counts.logout);
        });

        this.loginLogoutChartOptions = {
            ...this.loginLogoutChartOptions,
            series: [
                { name: 'Logins', data: loginData },
                { name: 'Logouts', data: logoutData },
            ],
            xaxis: {
                ...this.loginLogoutChartOptions.xaxis,
                categories,
            },
        };
    }

    private prepareUserActivityData(): void {
        const userActivity = this.logs.reduce((acc, log) => {
            acc[log.username] = (acc[log.username] || 0) + 1;
            return acc;
        }, {});

        // Sort users by activity count in descending order
        const sortedUsers = Object.entries(userActivity)
            .sort(([, a], [, b]) => Number(b) - Number(a))
            .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
        console.log(sortedUsers);
        this.userActivityChartOptions = {
            ...this.userActivityChartOptions,
            series: Object.values(userActivity) as number[],
            labels: Object.keys(userActivity) as string[],
        };
    }

    private prepareTimeDistributionData(): void {
        const timeSlots = Array(24).fill(0);
        const categories = Array.from({ length: 24 }, (_, i) => `${i}:00`);

        this.logs.forEach((log) => {
            const hour = new Date(log.timestamp).getHours();
            timeSlots[hour]++;
        });

        this.timeDistributionChartOptions = {
            ...this.timeDistributionChartOptions,
            series: [
                {
                    name: 'Activities',
                    data: timeSlots,
                },
            ],
            xaxis: {
                ...this.timeDistributionChartOptions.xaxis,
                categories,
            },
        };
    }

    private prepareActivityDistributionData(): void {
        let categories: string[] = [];
        let data: number[] = [];

        switch (this.timePeriod) {
            case 'day':
                // Group by hour
                categories = Array.from({ length: 24 }, (_, i) => `${i}:00`);
                data = Array(24).fill(0);
                this.logs.forEach((log) => {
                    const hour = new Date(log.timestamp).getHours();
                    data[hour]++;
                });
                break;

            case 'week':
                // Group by day of week
                categories = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                data = Array(7).fill(0);
                this.logs.forEach((log) => {
                    const day = new Date(log.timestamp).getDay();
                    data[day]++;
                });
                break;

            case 'month':
                // Group by day of month
                const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
                categories = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);
                data = Array(daysInMonth).fill(0);
                this.logs.forEach((log) => {
                    const day = new Date(log.timestamp).getDate() - 1;
                    if (day >= 0 && day < daysInMonth) {
                        data[day]++;
                    }
                });
                break;
        }

        this.activityDistributionChartOptions = {
            ...this.activityDistributionChartOptions,
            series: [{ name: 'Activities', data }],
            xaxis: {
                ...this.activityDistributionChartOptions.xaxis,
                categories,
            },
        };
    }

    private prepareMessageStatisticsData(): void {
        if (!this.logs || this.logs.length === 0 || !this.fileHistory || this.fileHistory.length === 0) {
            return;
        }

        // Get the last 7 days
        const dates = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        // Initialize data arrays for MT messages
        const mtIncoming = new Array(7).fill(0);
        const mtOutgoing = new Array(7).fill(0);
        const mtConverted = new Array(7).fill(0);

        // Initialize data arrays for MX messages
        const mxIncoming = new Array(7).fill(0);
        const mxOutgoing = new Array(7).fill(0);
        const mxConverted = new Array(7).fill(0);

        // Process file history
        this.fileHistory.forEach((record) => {
            const recordDate = new Date(record.timestamp).toISOString().split('T')[0];
            const dateIndex = dates.indexOf(recordDate);

            if (dateIndex !== -1) {
                if (record.message_type === 'MT') {
                    switch (record.action) {
                        case 'received':
                            mtIncoming[dateIndex]++;
                            break;
                        case 'sent':
                            mtOutgoing[dateIndex]++;
                            break;
                        case 'converted':
                            mtConverted[dateIndex]++;
                            break;
                    }
                } else if (record.message_type === 'MX') {
                    switch (record.action) {
                        case 'received':
                            mxIncoming[dateIndex]++;
                            break;
                        case 'sent':
                            mxOutgoing[dateIndex]++;
                            break;
                        case 'converted':
                            mxConverted[dateIndex]++;
                            break;
                    }
                }
            }
        });

        // Update MT chart
        this.messageStatsMTChartOptions = {
            ...this.messageStatsMTChartOptions,
            series: [
                { name: 'Incoming', data: mtIncoming },
                { name: 'Outgoing', data: mtOutgoing },
                { name: 'Converted', data: mtConverted },
            ],
            xaxis: {
                ...this.messageStatsMTChartOptions.xaxis,
                categories: dates.map((date) => new Date(date).toLocaleDateString()),
            },
        };

        // Update MX chart
        this.messageStatsMXChartOptions = {
            ...this.messageStatsMXChartOptions,
            series: [
                { name: 'Incoming', data: mxIncoming },
                { name: 'Outgoing', data: mxOutgoing },
                { name: 'Converted', data: mxConverted },
            ],
            xaxis: {
                ...this.messageStatsMXChartOptions.xaxis,
                categories: dates.map((date) => new Date(date).toLocaleDateString()),
            },
        };
    }

    private updateCharts(fileStats: any): void {
        // Update MT chart
        this.messageStatsMTChartOptions = {
            ...this.messageStatsMTChartOptions,
            series: [
                { name: 'Incoming', data: fileStats.stats.mt.incoming },
                { name: 'Outgoing', data: fileStats.stats.mt.outgoing },
                { name: 'Converted', data: fileStats.stats.mt.converted },
                { name: 'Archived', data: fileStats.stats.mt.archived },
            ],
            xaxis: {
                ...this.messageStatsMTChartOptions.xaxis,
                categories: fileStats.dates,
            },
        };

        // Update MX chart
        this.messageStatsMXChartOptions = {
            ...this.messageStatsMXChartOptions,
            series: [
                { name: 'Incoming', data: fileStats.stats.mx.incoming },
                { name: 'Outgoing', data: fileStats.stats.mx.outgoing },
                { name: 'Converted', data: fileStats.stats.mx.converted },
                { name: 'Archived', data: fileStats.stats.mx.archived },
            ],
            xaxis: {
                ...this.messageStatsMXChartOptions.xaxis,
                categories: fileStats.dates,
            },
        };

        // Update current stats display
        this.currentStats = fileStats.current_stats;
    }

    // Add watcher for timePeriod changes
    ngOnChanges(changes: SimpleChanges) {
        if (changes.timePeriod) {
            this.prepareActivityDistributionData();
        }
    }
}
