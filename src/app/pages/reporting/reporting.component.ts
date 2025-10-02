import { AfterViewInit, ChangeDetectorRef, Component, inject, ViewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import Chart from 'chart.js/auto';

import * as Highcharts from 'highcharts';
import { HighchartsChartModule } from 'highcharts-angular';

import { MatSort } from '@angular/material/sort';
import { MatTable, MatTableDataSource, MatTableModule } from '@angular/material/table';
import { AggregatedTransferData } from 'app/shared/models/AggregatedMessageData';
import { TransferCount } from 'app/shared/models/ReportingMessageCount';
import { ReportingService } from 'app/shared/services/reporting.service';
import { SeriesBarOptions, XAxisOptions } from 'highcharts';

@Component({
    selector: 'app-reporting',
    standalone: true,
    imports: [
        MatIconModule,
        MatDatepickerModule,
        MatFormFieldModule,
        MatInputModule,
        FormsModule,
        ReactiveFormsModule,
        MatMenuModule,
        MatButtonModule,
        HighchartsChartModule,
        MatTableModule,
        MatPaginatorModule,
    ],
    templateUrl: './reporting.component.html',
    styleUrl: './reporting.component.css',
    providers: [provideNativeDateAdapter()],
})
export class ReportingComponent implements AfterViewInit {
    private reportingService = inject(ReportingService);
    private totalMessagesChart: Chart | undefined;
    private outputMessagesChart: Chart | undefined;
    private totalCorrespondantCountryChart: Chart | undefined;
    private correspondantCountryChart: Chart | undefined;
    Highcharts: typeof Highcharts = Highcharts;
  
    inputTransferByCurrency: Highcharts.Options = {
        chart: {
            type: 'pie',
        },
        title: {
            text: 'My Doughnut Chart',
        },
        plotOptions: {
            pie: {
                innerSize: '50%',
                dataLabels: {
                    enabled: true,
                    format: '{point.name}: {point.percentage:.1f} %',
                },
            },
        },
        series: [
            {
                name: 'Share',
                type: 'pie',
                data: [
                    { name: 'Category A', y: 30 },
                    { name: 'Category B', y: 20 },
                    { name: 'Category C', y: 50 },
                ],
                showInLegend: true,
            },
        ],
        tooltip: {
            pointFormat: '{series.name}: <b>{point.y}%</b>',
        },
        exporting: {
            buttons: {
                contextButton: {
                    menuItems: ['printChart'],
                },
            },
        },
    };

    outputTransferByCurrency: Highcharts.Options = {
        chart: {
            type: 'pie',
        },
        title: {
            text: 'My Doughnut Chart',
        },
        plotOptions: {
            pie: {
                innerSize: '50%',
                dataLabels: {
                    enabled: true,
                    format: '{point.name}: {point.percentage:.1f} %',
                },
            },
        },
        series: [
            {
                name: 'Share',
                type: 'pie',
                data: [
                    { name: 'Category A', y: 30 },
                    { name: 'Category B', y: 20 },
                    { name: 'Category C', y: 50 },
                ],
                showInLegend: true,
            },
        ],
        tooltip: {
            pointFormat: '{series.name}: <b>{point.y}%</b>',
        },
        exporting: {
            buttons: {
                contextButton: {
                    menuItems: ['printChart'],
                },
            },
        },
    };

    inputTransferByCurrencyByCountry: Highcharts.Options = {
        chart: {
            type: 'bar',
        },
        title: {
            text: 'My Bar Chart with Multiple Series',
        },
        xAxis: {
            categories: ['No data'],
            title: {
                text: null,
            },
        } as XAxisOptions,
        yAxis: {
            min: 0,
            title: {
                text: 'Total',
                align: 'high',
            },
            labels: {
                overflow: 'justify',
            },
        },
        series: [
            {
                name: 'No data',
                type: 'bar',
                data: [0, 0],
            },
            {
                name: 'No data',
                type: 'bar',
                data: [0, 0],
            },
            {
                name: 'No data',
                type: 'bar',
                data: [0, 0],
            },
        ],
        exporting: {
            buttons: {
                contextButton: {
                    menuItems: ['printChart'],
                },
            },
        },
    };

    outputTransferByCurrencyByCountry: Highcharts.Options = {
        chart: {
            type: 'bar',
        },
        title: {
            text: 'My Bar Chart with Multiple Series',
        },
        xAxis: {
            categories: ['No data'],
            title: {
                text: null,
            },
        } as XAxisOptions,
        yAxis: {
            min: 0,
            title: {
                text: 'Total',
                align: 'high',
            },
            labels: {
                overflow: 'justify',
            },
        },
        series: [
            {
                name: 'No data',
                type: 'bar',
                data: [0, 0],
            },
            {
                name: 'No data',
                type: 'bar',
                data: [0, 0],
            },
            {
                name: 'No data',
                type: 'bar',
                data: [0, 0],
            },
        ],
        exporting: {
            buttons: {
                contextButton: {
                    menuItems: ['printChart'],
                },
            },
        },
    };

    public transferCountInput: TransferCount = {
        transferCount: 0,
        correspondantCount: 0,
        correspondantCountryCount: 0,
    };
    public transferCountOutput: TransferCount = {
        transferCount: 0,
        correspondantCount: 0,
        correspondantCountryCount: 0,
    };

    public today: Date = new Date();
    private thirtyDaysAgo: Date;
    readonly startDate = new FormControl('');
    readonly endDate = new FormControl(this.today.toISOString());

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;
    @ViewChild(MatTable) table!: MatTable<AggregatedTransferData>;
    dataSource = new MatTableDataSource<AggregatedTransferData>([]);

    @ViewChild(MatPaginator) outputPaginator!: MatPaginator;
    @ViewChild(MatSort) outputSort!: MatSort;
    @ViewChild(MatTable) outputTable!: MatTable<AggregatedTransferData>;
    outputDataSource = new MatTableDataSource<AggregatedTransferData>([]);

    displayedColumns = ['correspondantCountry', 'correspondantBic', 'currency', 'amount', 'count'];

    printDashboard() {
        const printContent = document.getElementById('dashboard')!.outerHTML;
        const printWindow = window.open('', '_blank', 'width=900,height=650');

        // Check if printWindow is successfully opened
        if (printWindow) {
            // Get the style elements from the current document
            const styleSheets = Array.from(document.styleSheets);

            // Construct a string with styles for the print page
            let styles = '';
            styleSheets.forEach((sheet: any) => {
                if (sheet.href) {
                    // External stylesheets
                    styles += `<link rel="stylesheet" type="text/css" href="${sheet.href}">`;
                } else if (sheet.cssRules) {
                    // Internal styles
                    Array.from(sheet.cssRules).forEach((rule: any) => {
                        styles += `<style>${rule.cssText}</style>`;
                    });
                }
            });

            // Inject styles and content into the print window
            printWindow.document.open();
            printWindow.document.write(`
        <html>
          <head>
            <title>Print Dashboard</title>
            ${styles}
            <style>
              /* Set the print page size to A3 */
              @page {
                size: A3 landscape; /* Or 'A3 portrait' depending on your layout */
                margin: 20mm; /* Adjust margins as needed */
              }
  
              /* Ensure that the charts and tables are well laid out */
              .charts-section {
                display: flex;
                gap: 20px;
                margin-bottom: 20px;
                page-break-after: always; /* Ensure a page break after charts if necessary */
              }
  
              /* Page break before the table */
              .page-break {
                page-break-before: always;
                display: block;
                height: 0;
              }
  
              /* Prevent body margin */
              body {
                margin: 0;
                padding: 0;
              }
  
              /* Prevent truncation of charts */
              .card {
                width: 100%;
                height: auto;
                max-height: 600px;
                overflow: hidden;
              }
  
              /* Ensure charts do not overflow */
              @media print {
                .highcharts-container {
                  width: 100% !important;
                  height: auto !important;
                }
              }
            </style>
          </head>
          <body>
            <div id="printContent">
              ${printContent}
              <div class="page-break"></div> <!-- Ensure the table starts on a new page -->
            </div>
          </body>
        </html>
      `);
            printWindow.document.close();

            // Trigger print dialog
            printWindow.print();
        } else {
            console.error('Failed to open print window.');
        }
    }

    constructor(private cdr: ChangeDetectorRef) {
        this.thirtyDaysAgo = new Date(this.today);
        this.thirtyDaysAgo.setDate(this.today.getDate() - 1000);
        this.startDate.setValue(this.thirtyDaysAgo.toISOString());
    }

    formatDateToISOString(date: string | null): string {
        let parsedDate = new Date(date ?? new Date());
        parsedDate;
        return parsedDate.toISOString();
    }

    applyFilter(event: Event) {
        const filterValue = (event.target as HTMLInputElement).value;
        this.dataSource.filter = filterValue.trim().toLowerCase();
        this.outputDataSource.filter = filterValue.trim().toLowerCase();

        if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
        }
        if (this.outputDataSource.paginator) {
            this.outputDataSource.paginator.firstPage();
        }
    }

    ngAfterViewInit() {
        this.thirtyDaysAgo.setDate(this.today.getDate() - 30);
        this.initTotalMessagesChart();
        this.initOutputMessagesChart();
        this.initTotalCorrespondantCountryChart();
        this.initCorrespondantCountryChart();
        
        // Set up paginator and sorting
        if (this.paginator) {
            this.dataSource.paginator = this.paginator;
        }
        
        // Set up filter predicate for all columns
        this.dataSource.filterPredicate = (data: any, filter: string) => {
            const dataStr = Object.keys(data).reduce((currentTerm: string, key: string) => {
                return currentTerm + (data as { [key: string]: any })[key] + '◬';
            }, '').toLowerCase();
            
            const transformedFilter = filter.trim().toLowerCase();
            return dataStr.indexOf(transformedFilter) != -1;
        };

        this.outputDataSource.filterPredicate = this.dataSource.filterPredicate;

        this.filterDashboard();
    }

    private initTotalMessagesChart() {
        // Clean up existing chart if it exists
        if (this.totalMessagesChart) {
            this.totalMessagesChart.destroy();
        }

        const ctx = document.getElementById('totalMessagesChart') as HTMLCanvasElement;
        if (!ctx) return;

        this.totalMessagesChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: '',
                    data: [300, 450, 400, 480, 520, 510, 550],
                    fill: true,
                    backgroundColor: 'rgba(21, 37, 64, 0.15)',
                    borderColor: '#152540',
                    tension: 0.4,
                    borderWidth: 2
                }]
            },
            options: {
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        backgroundColor: '#152540',
                        titleColor: '#fff',
                        bodyColor: '#fff'
                    }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                },
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    private initOutputMessagesChart() {
        // Clean up existing chart if it exists
        if (this.outputMessagesChart) {
            this.outputMessagesChart.destroy();
        }

        const ctx = document.getElementById('outputMessagesChart') as HTMLCanvasElement;
        if (!ctx) return;

        this.outputMessagesChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: '',
                    data: [300, 450, 400, 480, 520, 510, 550],
                    fill: true,
                    backgroundColor: 'rgba(21, 37, 64, 0.15)',
                    borderColor: '#152540',
                    tension: 0.4,
                    borderWidth: 2
                }]
            },
            options: {
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        backgroundColor: '#152540',
                        titleColor: '#fff',
                        bodyColor: '#fff'
                    }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                },
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    private initTotalCorrespondantCountryChart() {
        // Clean up existing chart if it exists
        if (this.totalCorrespondantCountryChart) {
            this.totalCorrespondantCountryChart.destroy();
        }

        this.totalCorrespondantCountryChart = new Chart('totalcorrespondantCountryChart', {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: '',
                    data: [300, 450, 400, 480, 520, 510, 550],
                    fill: true,
                    backgroundColor: 'rgba(21, 37, 64, 0.15)',
                    borderColor: '#1f7a1f',
                    tension: 0.4,
                    borderWidth: 2
                }]
            },
            options: {
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        backgroundColor: '#152540',
                        titleColor: '#fff',
                        bodyColor: '#fff'
                    }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                },
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    private initCorrespondantCountryChart() {
        // Clean up existing chart if it exists
        if (this.correspondantCountryChart) {
            this.correspondantCountryChart.destroy();
        }

        const ctx = document.getElementById('correspondantCountryChart') as HTMLCanvasElement;
        if (!ctx) return;

        this.correspondantCountryChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: '',
                    data: [300, 450, 400, 480, 520, 510, 550],
                    fill: true,
                    backgroundColor: 'rgba(220, 38, 38, 0.15)', // Light red background
                    borderColor: '#dc2626', // Red border
                    tension: 0.4,
                    borderWidth: 2
                }]
            },
            options: {
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        backgroundColor: '#dc2626',
                        titleColor: '#fff',
                        bodyColor: '#fff'
                    }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                },
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    ngOnDestroy() {
        if (this.totalMessagesChart) {
            this.totalMessagesChart.destroy();
        }
        if (this.outputMessagesChart) {
            this.outputMessagesChart.destroy();
        }
        if (this.totalCorrespondantCountryChart) {
            this.totalCorrespondantCountryChart.destroy();
        }
        if (this.correspondantCountryChart) {
            this.correspondantCountryChart.destroy();
        }
    }

    filterDashboard() {
        let startDate = this.formatDateToISOString(this.startDate.value);
        let endDate = this.formatDateToISOString(this.endDate.value);

        this.reportingService.getTransferCount(startDate, endDate).subscribe((data) => {
            this.transferCountInput.transferCount = data.inputMessageCount;
            this.transferCountOutput.transferCount = data.outputMessageCount;
        });

        this.reportingService.getTransferCorrespondantCount(startDate, endDate).subscribe((data) => {
            this.transferCountInput.correspondantCount = data.inputMessageCount;
            this.transferCountOutput.correspondantCount = data.outputMessageCount;
        });

        this.reportingService.getTransferCorrespondantCountryCount(startDate, endDate).subscribe((data) => {
            this.transferCountInput.correspondantCountryCount = data.inputMessageCount;
            this.transferCountOutput.correspondantCountryCount = data.outputMessageCount;
        });
  

        this.reportingService.getInputTransferAmountByCurrencyByCountry().subscribe((data) => {
            const categories = Array.from(
                new Set(data.map((item: AggregatedTransferData) => item.correspondantCountry))
            ) as string[];
            const seriesData: SeriesBarOptions[] = [];
            data.forEach((item: any) => {
                let series = seriesData.find((s) => s.name === item.currency) as SeriesBarOptions | undefined;
                if (!series) {
                    series = {
                        name: item.currency,
                        type: 'bar',
                        data: Array(categories.length).fill(0),
                    };
                    seriesData.push(series);
                }
                const countryIndex = categories.indexOf(item.correspondantCountry);
                if (countryIndex !== -1 && series.data) {
                    series.data[countryIndex] = item.amount;
                }
            });
            console.log('categories ', categories);
            console.log('seriesData ', seriesData);
            this.inputTransferByCurrencyByCountry = {
                chart: {
                    type: 'bar',
                },
                title: {
                    text: 'Transfer amount by country by currency',
                },
                colors: ['#4da1a4','#e2a161','#32659a','#ffe7c9', '#e2a161', '#3f291d', '#32659a'],
                xAxis: {
                    categories: categories,
                    title: {
                        text: null,
                    },
                },
                yAxis: {
                    min: 0,
                    title: {
                        text: 'Total',
                        align: 'high',
                    },
                    labels: {
                        overflow: 'justify',
                    },
                },
                tooltip: {
                    valueSuffix: ' units',
                },
                plotOptions: {
                    series: {
                        dataLabels: {
                            enabled: true,
                        },
                    }
                },
                series: seriesData,
                exporting: {
                    buttons: {
                        contextButton: {
                            menuItems: ['printChart'],
                        },
                    },
                },
            };
        });

        this.reportingService.getOutputTransferAmountByCurrencyByCountry(startDate, endDate).subscribe((data) => {
            const categories = Array.from(
                new Set(data.map((item: AggregatedTransferData) => item.correspondantCountry))
            ) as string[];
            const seriesData: SeriesBarOptions[] = [];
            data.forEach((item: any) => {
                let series = seriesData.find((s) => s.name === item.currency) as SeriesBarOptions | undefined;
                if (!series) {
                    series = {
                        name: item.currency,
                        type: 'bar',
                        data: Array(categories.length).fill(0),
                    };
                    seriesData.push(series);
                }
                const countryIndex = categories.indexOf(item.correspondantCountry);
                if (countryIndex !== -1 && series.data) {
                    series.data[countryIndex] = item.amount;
                }
            });
            this.outputTransferByCurrencyByCountry = {
                chart: {
                    type: 'bar',
                },
                title: {
                    text: 'Transfer amount by country by currency',
                },
                colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a'],
                xAxis: {
                    categories: categories,
                    title: {
                        text: null,
                    },
                },
                yAxis: {
                    min: 0,
                    title: {
                        text: 'Total',
                        align: 'high',
                    },
                    labels: {
                        overflow: 'justify',
                    },
                },
                tooltip: {
                    valueSuffix: ' units',
                },
                plotOptions: {
                    series: {
                        dataLabels: {
                            enabled: true,
                        },
                    }
                },
                series: seriesData,
                exporting: {
                    buttons: {
                        contextButton: {
                            menuItems: ['printChart'],
                        },
                    },
                },
            };
        });

        this.reportingService.getInputTransferByCurrencyCount(startDate, endDate).subscribe((data) => {
            const transformedData = Object.entries(data).map(([name, y]) => ({
                name,
                y: y as number,
            }));

            this.inputTransferByCurrency = {
                chart: {
                    type: 'pie',
                },
                colors: ['#4da1a4','#e2a161', '#3f291d', '#32659a', '#32659a'],
                title: {
                    text: 'Transfers count by currency',
                },
                plotOptions: {
                    pie: {
                        innerSize: '50%',
                        dataLabels: {
                            enabled: true,
                            format: '{point.name}: {point.percentage:.1f} %',
                        },
                    },
                },
                series: [
                    {
                        name: 'Transfer made using this currency',
                        type: 'pie',
                        data: transformedData,
                        showInLegend: true,
                    },
                ],
                tooltip: {
                    pointFormat: '{series.name}: <b>{point.y}</b>',
                },
                exporting: {
                    buttons: {
                        contextButton: {
                            menuItems: ['printChart'],
                        },
                    },
                },
            };
        });

        this.reportingService.getOutputTransferByCurrencyCount(startDate, endDate).subscribe((data) => {
            const transformedData = Object.entries(data).map(([name, y]) => ({
                name,
                y: y as number,
            }));

            this.outputTransferByCurrency = {
                chart: {
                    type: 'pie',
                },
                colors: ['#4da1a4', ,'#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a'],
                title: {
                    text: 'Transfers count by currency',
                },
                plotOptions: {
                    pie: {
                        innerSize: '50%',
                        dataLabels: {
                            enabled: true,
                            format: '{point.name}: {point.percentage:.1f} %',
                        },
                    },
                },
                series: [
                    {
                        name: 'Transfer made using this currency',
                        type: 'pie',
                        data: transformedData,
                        showInLegend: true,
                    },
                ],
                tooltip: {
                    pointFormat: '{series.name}: <b>{point.y}</b>',
                },
                exporting: {
                    buttons: {
                        contextButton: {
                            menuItems: ['printChart'],
                        },
                    },
                },
            };
        });

        this.reportingService.getInputTransferAmountByCurrencyByCountryByBic(startDate, endDate).subscribe((data) => {
            this.dataSource.data = data;
            this.table.renderRows();
        });

        this.reportingService.getOutputTransferAmountByCurrencyByCountryByBic(startDate, endDate).subscribe((data) => {
            this.outputDataSource.data = data;
            this.outputTable.renderRows();
        });
    }
}