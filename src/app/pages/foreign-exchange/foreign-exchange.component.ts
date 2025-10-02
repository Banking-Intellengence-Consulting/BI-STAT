import { ChangeDetectorRef, Component, inject, ViewChild, AfterViewInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTable, MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AggregatedForeignExchange } from 'app/shared/models/AggregatedMessageData';
import { ForeignExchangeTransactionCount } from 'app/shared/models/ReportingMessageCount';
import { ReportingService } from 'app/shared/services/reporting.service';

import Highcharts, { XAxisOptions } from 'highcharts';
import { HighchartsChartModule } from 'highcharts-angular';
import Chart from 'chart.js/auto';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-foreign-exchange',
  standalone: true,
  imports: [
    MatIconModule,
    MatDatepickerModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
    MatMenuModule,
    MatButtonModule,
    HighchartsChartModule,
    MatTableModule,
    MatPaginatorModule,
    MatInputModule
  ],
  templateUrl: './foreign-exchange.component.html',
  styleUrl: './foreign-exchange.component.css',
  providers: [provideNativeDateAdapter(), DecimalPipe],
})
export class ForeignExchangeComponent implements AfterViewInit {
  @ViewChild('soldInputPaginator') soldInputPaginator!: MatPaginator;
  @ViewChild('boughtInputPaginator') boughtInputPaginator!: MatPaginator;
  @ViewChild('soldOutputPaginator') soldOutputPaginator!: MatPaginator;
  @ViewChild('boughtOutputPaginator') boughtOutputPaginator!: MatPaginator;

  private soldCountInputChart: Chart | undefined;
  private boughtCountInputChart: Chart | undefined;
  private partyACountInputChart: Chart | undefined;
  private partyBCountInputChart: Chart | undefined;
  private soldCountOutputChart: Chart | undefined;
  private boughtCountOutputChart: Chart | undefined;
  private partyACountOutputChart: Chart | undefined;
  private partyBCountOutputChart: Chart | undefined;
  public foreignExchangeTransactionCountInput: ForeignExchangeTransactionCount = {boughtCount: 0, soldCount: 0, partyACount: 0, partyBCount: 0};
  public foreignExchangeTransactionCountOutput: ForeignExchangeTransactionCount = {boughtCount: 0, soldCount: 0, partyACount: 0, partyBCount: 0};

  public today: Date = new Date();
  private thirtyDaysAgo: Date;
  readonly startDate = new FormControl('');
  readonly endDate = new FormControl(this.today.toISOString());

  @ViewChild(MatTable) soldInputTable!: MatTable<AggregatedForeignExchange>;
  soldInputdataSource = new MatTableDataSource<AggregatedForeignExchange>([]);

  @ViewChild(MatTable) boughtInputTable!: MatTable<AggregatedForeignExchange>;
  boughtInputDataSource = new MatTableDataSource<AggregatedForeignExchange>([]);

  @ViewChild(MatTable) soldOutputTable!: MatTable<AggregatedForeignExchange>;
  soldOutputdataSource = new MatTableDataSource<AggregatedForeignExchange>([]);

  @ViewChild(MatTable) boughtOutputTable!: MatTable<AggregatedForeignExchange>;
  boughtOutputDataSource = new MatTableDataSource<AggregatedForeignExchange>([]);

  displayedColumns = [
    'partyA',
    'partyB',
    'currency',
    'amount',
    'count'
  ];

  private reportingService = inject(ReportingService);
  Highcharts: typeof Highcharts = Highcharts;

  foreignSoldExchangeAmountPerCurrency: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Sold currency amount over the period'
    },
    xAxis: {
      categories: [] as string[]
    } as XAxisOptions,
    yAxis: {
      title: {
        text: 'Values'
      }
    },
    plotOptions: {
      column: {
        colorByPoint: true,
        colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a']
      }
    },
    series: [{
      name: 'Amount',
      type: 'column',
      data: [] as number[]
    }],
    credits: {
      enabled: false
    },
    exporting: {
      buttons: {
        contextButton: {
          menuItems: ['printChart']
        }
      }
    }
  };

  foreignSoldExchangeCountPerCurrency: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Sold transaction count by currency',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
          format: '{point.name}: {point.percentage:.1f} %',
        },
        colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a']
      },
    },
    series: [{
      name: 'Share',
      type: 'pie',
      data: [
        { name: 'Category A', y: 30 },
        { name: 'Category B', y: 20 },
        { name: 'Category C', y: 50 },
      ],
      showInLegend: true,
    }],
    tooltip: {
      pointFormat: '{series.name}: <b>{point.y}%</b>',
    },
    exporting: {
      buttons: {
        contextButton: {
          menuItems: ['printChart']
        }
      }
    }
  };

  foreignBoughtExchangeAmountPerCurrency: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Bought currency amount over the period'
    },
    xAxis: {
      categories: [] as string[]
    } as XAxisOptions,
    yAxis: {
      title: {
        text: 'Values'
      }
    },
    plotOptions: {
      column: {
        colorByPoint: true,
        colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a']
      }
    },
    series: [{
      name: 'Amount',
      type: 'column',
      data: [] as number[]
    }],
    credits: {
      enabled: false
    },
    exporting: {
      buttons: {
        contextButton: {
          menuItems: ['printChart']
        }
      }
    }
  };

  foreignBoughtExchangeCountPerCurrency: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Bought transaction count by currency',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
          format: '{point.name}: {point.percentage:.1f} %',
        },
        colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a']
      },
    },
    series: [{
      name: 'Share',
      type: 'pie',
      data: [
        { name: 'Category A', y: 30 },
        { name: 'Category B', y: 20 },
        { name: 'Category C', y: 50 },
      ],
      showInLegend: true,
    }],
    tooltip: {
      pointFormat: '{series.name}: <b>{point.y}%</b>',
    },
    exporting: {
      buttons: {
        contextButton: {
          menuItems: ['printChart']
        }
      }
    }
  };

  foreignSoldExchangeAmountPerCurrencyOutput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Sold currency amount over the period'
    },
    xAxis: {
      categories: [] as string[]
    } as XAxisOptions,
    yAxis: {
      title: {
        text: 'Values'
      }
    },
    plotOptions: {
      column: {
        colorByPoint: true,
        colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a']
      }
    },
    series: [{
      name: 'Amount',
      type: 'column',
      data: [] as number[]
    }],
    credits: {
      enabled: false
    },
    exporting: {
      buttons: {
        contextButton: {
          menuItems: ['printChart']
        }
      }
    }
  };

  foreignSoldExchangeCountPerCurrencyOutput: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Sold transaction count by currency',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
          format: '{point.name}: {point.percentage:.1f} %',
        },
        colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a']
      },
    },
    series: [{
      name: 'Share',
      type: 'pie',
      data: [
        { name: 'Category A', y: 30 },
        { name: 'Category B', y: 20 },
        { name: 'Category C', y: 50 },
      ],
      showInLegend: true,
    }],
    tooltip: {
      pointFormat: '{series.name}: <b>{point.y}%</b>',
    },
    exporting: {
      buttons: {
        contextButton: {
          menuItems: ['printChart']
        }
      }
    }
  };

  foreignBoughtExchangeAmountPerCurrencyOutput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Bought currency amount over the period'
    },
    xAxis: {
      categories: [] as string[]
    } as XAxisOptions,
    yAxis: {
      title: {
        text: 'Values'
      }
    },
    plotOptions: {
      column: {
        colorByPoint: true,
        colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a']
      }
    },
    series: [{
      name: 'Amount',
      type: 'column',
      data: [] as number[]
    }],
    credits: {
      enabled: false
    },
    exporting: {
      buttons: {
        contextButton: {
          menuItems: ['printChart']
        }
      }
    }
  };

  foreignBoughtExchangeCountPerCurrencyOutput: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Bought transaction count by currency',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
          format: '{point.name}: {point.percentage:.1f} %',
        },
        colors: ['#4da1a4', '#e2a161', '#3f291d', '#32659a', '#4da1a4', '#32659a']
      },
    },
    series: [{
      name: 'Share',
      type: 'pie',
      data: [
        { name: 'Category A', y: 30 },
        { name: 'Category B', y: 20 },
        { name: 'Category C', y: 50 },
      ],
      showInLegend: true,
    }],
    tooltip: {
      pointFormat: '{series.name}: <b>{point.y}%</b>',
    },
    exporting: {
      buttons: {
        contextButton: {
          menuItems: ['printChart']
        }
      }
    }
  };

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

  printDashboard() {
    const printContent = document.getElementById('dashboard')!.outerHTML;
    const printWindow = window.open('', '_blank', 'width=900,height=650');
    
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

  ngAfterViewInit() {
    this.thirtyDaysAgo.setDate(this.today.getDate() - 30);
    this.initCharts();
    this.filterDashboard();
    
    // Initialize paginators
    this.soldInputdataSource.paginator = this.soldInputPaginator;
    this.boughtInputDataSource.paginator = this.boughtInputPaginator;
    this.soldOutputdataSource.paginator = this.soldOutputPaginator;
    this.boughtOutputDataSource.paginator = this.boughtOutputPaginator;
  }

  private initCharts() {
    this.initSoldCountInputChart();
    this.initBoughtCountInputChart();
    this.initPartyACountInputChart();
    this.initPartyBCountInputChart();
    this.initSoldCountOutputChart();
    this.initBoughtCountOutputChart();
    this.initPartyACountOutputChart();
    this.initPartyBCountOutputChart();
  }

  private initSoldCountInputChart() {
    if (this.soldCountInputChart) {
      this.soldCountInputChart.destroy();
    }

    this.soldCountInputChart = new Chart('soldCountInputChart', {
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

  private initBoughtCountInputChart() {
    if (this.boughtCountInputChart) {
      this.boughtCountInputChart.destroy();
    }

    this.boughtCountInputChart = new Chart('boughtCountInputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [250, 380, 420, 450, 480, 460, 500],
          fill: true,
          backgroundColor: 'rgba(220, 38, 38, 0.07)', // light red fill
          borderColor: '#dc2626', // deep red line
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

  private initPartyACountInputChart() {
    if (this.partyACountInputChart) {
      this.partyACountInputChart.destroy();
    }

    this.partyACountInputChart = new Chart('partyACountInputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [280, 320, 380, 410, 430, 450, 470],
          fill: true,
          backgroundColor: 'rgba(34, 139, 34, 0.07)', // translucent green fill
          borderColor: '#1f7a1f', // strong green line
          tension: 0.4,
          borderWidth: 2
        }]
      },
      options: {
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: true,
            backgroundColor: '#1f7a1f',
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

  private initPartyBCountInputChart() {
    if (this.partyBCountInputChart) {
      this.partyBCountInputChart.destroy();
    }

    this.partyBCountInputChart = new Chart('partyBCountInputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [220, 280, 320, 350, 380, 400, 420],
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

  private initSoldCountOutputChart() {
    if (this.soldCountOutputChart) {
      this.soldCountOutputChart.destroy();
    }

    this.soldCountOutputChart = new Chart('soldCountOutputChart', {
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

  private initBoughtCountOutputChart() {
    if (this.boughtCountOutputChart) {
      this.boughtCountOutputChart.destroy();
    }

    this.boughtCountOutputChart = new Chart('boughtCountOutputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [250, 380, 420, 450, 480, 460, 500],
          fill: true,
          backgroundColor: 'rgba(220, 38, 38, 0.07)',
          borderColor: '#dc2626',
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

  private initPartyACountOutputChart() {
    if (this.partyACountOutputChart) {
      this.partyACountOutputChart.destroy();
    }

    this.partyACountOutputChart = new Chart('partyACountOutputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [280, 320, 380, 410, 430, 450, 470],
          fill: true,
          backgroundColor: 'rgba(34, 139, 34, 0.07)',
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
            backgroundColor: '#1f7a1f',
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

  private initPartyBCountOutputChart() {
    if (this.partyBCountOutputChart) {
      this.partyBCountOutputChart.destroy();
    }

    this.partyBCountOutputChart = new Chart('partyBCountOutputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [220, 280, 320, 350, 380, 400, 420],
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

  ngOnDestroy() {
    if (this.soldCountInputChart) {
      this.soldCountInputChart.destroy();
    }
    if (this.boughtCountInputChart) {
      this.boughtCountInputChart.destroy();
    }
    if (this.partyACountInputChart) {
      this.partyACountInputChart.destroy();
    }
    if (this.partyBCountInputChart) {
      this.partyBCountInputChart.destroy();
    }
    if (this.soldCountOutputChart) {
      this.soldCountOutputChart.destroy();
    }
    if (this.boughtCountOutputChart) {
      this.boughtCountOutputChart.destroy();
    }
    if (this.partyACountOutputChart) {
      this.partyACountOutputChart.destroy();
    }
    if (this.partyBCountOutputChart) {
      this.partyBCountOutputChart.destroy();
    }
  }

  filterDashboard() {
    let startDate = this.formatDateToISOString(this.startDate.value);
    let endDate = this.formatDateToISOString(this.endDate.value);

    this.reportingService
      .getInputForeignExchangeTransactionCount(startDate, endDate)
      .subscribe((data) => {
        this.foreignExchangeTransactionCountInput.soldCount = data.soldCount;
        this.foreignExchangeTransactionCountInput.boughtCount = data.boughtCount;
        this.foreignExchangeTransactionCountInput.partyACount = data.partyACount;
        this.foreignExchangeTransactionCountInput.partyBCount = data.partyBCount;
      });

      this.reportingService
      .getOutputForeignExchangeTransactionCount(startDate, endDate)
      .subscribe((data) => {
        this.foreignExchangeTransactionCountOutput.soldCount = data.soldCount;
        this.foreignExchangeTransactionCountOutput.boughtCount = data.boughtCount;
        this.foreignExchangeTransactionCountOutput.partyACount = data.partyACount;
        this.foreignExchangeTransactionCountOutput.partyBCount = data.partyBCount;
      });

      this.reportingService
      .getInputForeignExchangeSoldTransactionByCurrency(startDate, endDate)
      .subscribe((data) => {
        const categories = data.map((item: { currency: string }) => item.currency);
        const amounts = data.map((item: { amount: number }) => item.amount);

        const seriesData = data.map((item: { currency: string, count: number }) => ({
          name: item.currency,
          y: item.count
        }));

        console.log('amontsPerCurrency', data);
        this.foreignSoldExchangeAmountPerCurrency = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Sold currency amount over the period'
          },
          xAxis: {
            categories: categories
          },
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Amount',
            type: 'column',
            data: amounts
          }]
        };
        this.foreignSoldExchangeCountPerCurrency = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Sold transaction count by currency',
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
          series: [{
            name: 'Transaction made using this currency',
            type: 'pie',
            data: seriesData,
            showInLegend: true,
          }],
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y}</b>',
          },
          exporting: {
            buttons: {
              contextButton: {
                menuItems: ['printChart']
              }
            }
          }
        };
        this.cdr.detectChanges();
      });

      this.reportingService
      .getOutputForeignExchangeSoldTransactionByCurrency(startDate, endDate)
      .subscribe((data) => {
        const categories = data.map((item: { currency: string }) => item.currency);
        const amounts = data.map((item: { amount: number }) => item.amount);

        const seriesData = data.map((item: { currency: string, count: number }) => ({
          name: item.currency,
          y: item.count
        }));

        console.log('amontsPerCurrency', data);
        this.foreignSoldExchangeAmountPerCurrencyOutput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Sold currency amount over the period'
          },
          xAxis: {
            categories: categories
          },
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Amount',
            type: 'column',
            data: amounts
          }]
        };
        this.foreignSoldExchangeCountPerCurrencyOutput = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Sold transaction count by currency',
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
          series: [{
            name: 'Transaction made using this currency',
            type: 'pie',
            data: seriesData,
            showInLegend: true,
          }],
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y}</b>',
          },
          exporting: {
            buttons: {
              contextButton: {
                menuItems: ['printChart']
              }
            }
          }
        };
        this.cdr.detectChanges();
      });

      this.reportingService
      .getInputForeignExchangeBoughtTransactionByCurrency(startDate, endDate)
      .subscribe((data) => {
        const categories = data.map((item: { currency: string }) => item.currency);
        const amounts = data.map((item: { amount: number }) => item.amount);

        const seriesData = data.map((item: { currency: string, count: number }) => ({
          name: item.currency,
          y: item.count
        }));

        console.log('amontsPerCurrency', data);
        this.foreignBoughtExchangeAmountPerCurrency = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Bought currency amount over the period'
          },
          xAxis: {
            categories: categories
          },
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Amount',
            type: 'column',
            data: amounts
          }]
        };
        this.foreignBoughtExchangeCountPerCurrency = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Bought transaction count by currency',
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
          series: [{
            name: 'Bought transaction made using this currency',
            type: 'pie',
            data: seriesData,
            showInLegend: true,
          }],
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y}</b>',
          },
          exporting: {
            buttons: {
              contextButton: {
                menuItems: ['printChart']
              }
            }
          }
        };
        this.cdr.detectChanges();
      });

      this.reportingService
      .getOutputForeignExchangeBoughtTransactionByCurrency(startDate, endDate)
      .subscribe((data) => {
        const categories = data.map((item: { currency: string }) => item.currency);
        const amounts = data.map((item: { amount: number }) => item.amount);

        const seriesData = data.map((item: { currency: string, count: number }) => ({
          name: item.currency,
          y: item.count
        }));

        console.log('amontsPerCurrency', data);
        this.foreignBoughtExchangeAmountPerCurrencyOutput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Bought currency amount over the period'
          },
          xAxis: {
            categories: categories
          },
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Amount',
            type: 'column',
            data: amounts
          }]
        };
        this.foreignBoughtExchangeCountPerCurrencyOutput = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Bought transaction count by currency',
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
          series: [{
            name: 'Bought transaction made using this currency',
            type: 'pie',
            data: seriesData,
            showInLegend: true,
          }],
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y}</b>',
          },
          exporting: {
            buttons: {
              contextButton: {
                menuItems: ['printChart']
              }
            }
          }
        };
        this.cdr.detectChanges();
      });

      this.reportingService.getInputForeignExchangeSoldAggregatedData(startDate, endDate)
      .subscribe(data => {
        this.soldInputdataSource.data = data;
        this.soldInputTable.renderRows();
      })

      this.reportingService.getOutputForeignExchangeSoldAggregatedData(startDate, endDate)
      .subscribe(data => {
        this.soldOutputdataSource.data = data;
        this.soldOutputTable.renderRows();
      })

      this.reportingService.getInputForeignExchangeBoughtAggregatedData(startDate, endDate)
      .subscribe(data => {
        this.boughtInputDataSource.data = data;
        this.boughtInputTable.renderRows();
      })

      this.reportingService.getOutputForeignExchangeBoughtAggregatedData(startDate, endDate)
      .subscribe(data => {
        this.boughtOutputDataSource.data = data;
        this.boughtOutputTable.renderRows();
      })
  }

  applyFilterSoldInput(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.soldInputdataSource.filter = filterValue.trim().toLowerCase();

    if (this.soldInputdataSource.paginator) {
      this.soldInputdataSource.paginator.firstPage();
    }
  }

  applyFilterBoughtInput(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.boughtInputDataSource.filter = filterValue.trim().toLowerCase();

    if (this.boughtInputDataSource.paginator) {
      this.boughtInputDataSource.paginator.firstPage();
    }
  }

  applyFilterSoldOutput(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.soldOutputdataSource.filter = filterValue.trim().toLowerCase();

    if (this.soldOutputdataSource.paginator) {
      this.soldOutputdataSource.paginator.firstPage();
    }
  }

  applyFilterBoughtOutput(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.boughtOutputDataSource.filter = filterValue.trim().toLowerCase();

    if (this.boughtOutputDataSource.paginator) {
      this.boughtOutputDataSource.paginator.firstPage();
    }
  }
}
