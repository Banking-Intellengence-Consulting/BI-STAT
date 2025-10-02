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
import { AggregatedFixedLoanDeposit } from 'app/shared/models/AggregatedMessageData';
import { FixedLoanDepositCount } from 'app/shared/models/ReportingMessageCount';
import { ReportingService } from 'app/shared/services/reporting.service';

import Highcharts, { XAxisOptions } from 'highcharts';
import { HighchartsChartModule } from 'highcharts-angular';
import { Chart } from 'chart.js';

@Component({
  selector: 'app-fixed-loan-deposit',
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
  templateUrl: './fixed-loan-deposit.component.html',
  styleUrl: './fixed-loan-deposit.component.css',
  providers: [provideNativeDateAdapter()],
})
export class FixedLoanDepositComponent implements AfterViewInit {

  private reportingService = inject(ReportingService);
  Highcharts: typeof Highcharts = Highcharts;

  public fixedLoanDepositCountInput: FixedLoanDepositCount = {avgInterestRate: 0, fixedLoanCount: 0, maxInterestRate: 0, minInterestRate: 0};
  public fixedLoanDepositCountOutput: FixedLoanDepositCount = {avgInterestRate: 0, fixedLoanCount: 0, maxInterestRate: 0, minInterestRate: 0};

  public today: Date = new Date();
  private thirtyDaysAgo: Date;
  readonly startDate = new FormControl('');
  readonly endDate = new FormControl(this.today.toISOString());

  @ViewChild(MatTable) inputTable!: MatTable<AggregatedFixedLoanDeposit>;
  inputdataSource = new MatTableDataSource<AggregatedFixedLoanDeposit>([]);
  @ViewChild(MatTable) outputTable!: MatTable<AggregatedFixedLoanDeposit>;
  outputDataSource = new MatTableDataSource<AggregatedFixedLoanDeposit>([]);

  @ViewChild('inputPaginator') inputPaginator!: MatPaginator;
  @ViewChild('outputPaginator') outputPaginator!: MatPaginator;
  @ViewChild(MatSort) inputSort!: MatSort;
  @ViewChild(MatSort) outputSort!: MatSort;

  private fixedLoanCountInputChart: Chart | undefined;
  private minInterestRateInputChart: Chart | undefined;
  private maxInterestRateInputChart: Chart | undefined;
  private avgInterestRateInputChart: Chart | undefined;
  private fixedLoanCountOutputChart: Chart | undefined;
  private minInterestRateOutputChart: Chart | undefined;
  private maxInterestRateOutputChart: Chart | undefined;
  private avgInterestRateOutputChart: Chart | undefined;

  constructor(private cdr: ChangeDetectorRef) {
    this.thirtyDaysAgo = new Date(this.today);
    this.thirtyDaysAgo.setDate(this.today.getDate() - 1000);
    this.startDate.setValue(this.thirtyDaysAgo.toISOString());
  }

  displayedColumns = [
    'counterParty',
    'operationType',
    'currency',
    'amount',
    'count'
  ];

  fixedLoanDepositByOpTypeInput: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'By operation type',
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
  fixedLoanDepositByOpTypeOutput: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'By operation type',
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

  fixedLoanDepositByCounterPartyInput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Amount By counter party'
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
  fixedLoanDepositByCounterPartyOutput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Amount By counter party'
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

  formatDateToISOString(date: string | null): string {
    let parsedDate = new Date(date ?? new Date());
    return parsedDate.toISOString();
  }

  ngAfterViewInit() {
    this.thirtyDaysAgo.setDate(this.today.getDate() - 30);
    this.filterDashboard();
    
    // Initialize paginators
    this.inputdataSource.paginator = this.inputPaginator;
    this.outputDataSource.paginator = this.outputPaginator;
    
    // Initialize sorting
    this.inputdataSource.sort = this.inputSort;
    this.outputDataSource.sort = this.outputSort;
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

  filterDashboard() {
    let startDate = this.formatDateToISOString(this.startDate.value);
    let endDate = this.formatDateToISOString(this.endDate.value);

    this.reportingService
      .getFixedLoanCount(startDate, endDate, true, false)
      .subscribe((data) => {
        this.fixedLoanDepositCountInput.fixedLoanCount = data.fixedLoanCount;
    });
    this.reportingService
      .getFixedLoanCount(startDate, endDate, false, true)
      .subscribe((data) => {
        this.fixedLoanDepositCountOutput.fixedLoanCount = data.fixedLoanCount;
    });

    this.reportingService
      .getFixedLoanInterestRate(startDate, endDate, true, false)
      .subscribe((data) => {
        this.fixedLoanDepositCountInput.minInterestRate = data.minInterestRate;
        this.fixedLoanDepositCountInput.maxInterestRate = data.maxInterestRate;
        this.fixedLoanDepositCountInput.avgInterestRate = data.avgInterestRate;
    });
    this.reportingService
      .getFixedLoanInterestRate(startDate, endDate, false, true)
      .subscribe((data) => {
        this.fixedLoanDepositCountOutput.minInterestRate = data.minInterestRate;
        this.fixedLoanDepositCountOutput.maxInterestRate = data.maxInterestRate;
        this.fixedLoanDepositCountOutput.avgInterestRate = data.avgInterestRate;
    });

    this.reportingService
      .getFixedLoanCountByTypeOfOperation(startDate, endDate, true, false)
      .subscribe((data) => {
        const transformedData = Object.entries(data).map(([name, y]) => ({
          name,
          y: y as number
        }));
        this.fixedLoanDepositByOpTypeInput = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'By operation type',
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
            data: transformedData,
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
    });
    this.reportingService
      .getFixedLoanCountByTypeOfOperation(startDate, endDate, false, true)
      .subscribe((data) => {
        const transformedData = Object.entries(data).map(([name, y]) => ({
          name,
          y: y as number
        }));
        this.fixedLoanDepositByOpTypeOutput = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'By operation type',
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
            data: transformedData,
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
    });

    this.reportingService
      .getFixedLoanByCounterParty(startDate, endDate, true, false)
      .subscribe((data) => {
       this.fixedLoanDepositByCounterPartyInput = {
        chart: {
          type: 'bar'
        },
        title: {
          text: 'Amount By counter party'
        },
        xAxis: {
          categories: Object.keys(data)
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
          data: Object.values(data).map((amount) => amount as number)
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
    });
    this.reportingService
      .getFixedLoanByCounterParty(startDate, endDate, false, true)
      .subscribe((data) => {
        this.fixedLoanDepositByCounterPartyOutput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Amount By counter party'
          },
          xAxis: {
            categories: Object.keys(data)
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
            data: Object.values(data).map((amount) => amount as number)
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
    });

    this.reportingService
      .getFixedLoanAggregatedData(startDate, endDate, true, false)
      .subscribe((data) => {
        this.inputdataSource.data = data;
        this.inputTable.renderRows();
    });
    this.reportingService
      .getFixedLoanAggregatedData(startDate, endDate, false, true)
      .subscribe((data) => {
        this.outputDataSource.data = data;
        this.outputTable.renderRows();
    });

    this.initCharts();
  }

  private initCharts() {
    this.initFixedLoanCountInputChart();
    this.initMinInterestRateInputChart();
    this.initMaxInterestRateInputChart();
    this.initAvgInterestRateInputChart();
    this.initFixedLoanCountOutputChart();
    this.initMinInterestRateOutputChart();
    this.initMaxInterestRateOutputChart();
    this.initAvgInterestRateOutputChart();
  }

  private initFixedLoanCountInputChart() {
    if (this.fixedLoanCountInputChart) {
      this.fixedLoanCountInputChart.destroy();
    }

    this.fixedLoanCountInputChart = new Chart('fixedLoanCountInputChart', {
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

  private initMinInterestRateInputChart() {
    if (this.minInterestRateInputChart) {
      this.minInterestRateInputChart.destroy();
    }

    this.minInterestRateInputChart = new Chart('minInterestRateInputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [2.5, 2.3, 2.4, 2.2, 2.1, 2.0, 1.9],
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

  private initMaxInterestRateInputChart() {
    if (this.maxInterestRateInputChart) {
      this.maxInterestRateInputChart.destroy();
    }

    this.maxInterestRateInputChart = new Chart('maxInterestRateInputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [4.5, 4.8, 5.0, 5.2, 5.5, 5.3, 5.4],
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

  private initAvgInterestRateInputChart() {
    if (this.avgInterestRateInputChart) {
      this.avgInterestRateInputChart.destroy();
    }

    this.avgInterestRateInputChart = new Chart('avgInterestRateInputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [3.5, 3.6, 3.7, 3.8, 3.9, 3.7, 3.8],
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

  private initFixedLoanCountOutputChart() {
    if (this.fixedLoanCountOutputChart) {
      this.fixedLoanCountOutputChart.destroy();
    }

    this.fixedLoanCountOutputChart = new Chart('fixedLoanCountOutputChart', {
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

  private initMinInterestRateOutputChart() {
    if (this.minInterestRateOutputChart) {
      this.minInterestRateOutputChart.destroy();
    }

    this.minInterestRateOutputChart = new Chart('minInterestRateOutputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [2.5, 2.3, 2.4, 2.2, 2.1, 2.0, 1.9],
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

  private initMaxInterestRateOutputChart() {
    if (this.maxInterestRateOutputChart) {
      this.maxInterestRateOutputChart.destroy();
    }

    this.maxInterestRateOutputChart = new Chart('maxInterestRateOutputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [4.5, 4.8, 5.0, 5.2, 5.5, 5.3, 5.4],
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

  private initAvgInterestRateOutputChart() {
    if (this.avgInterestRateOutputChart) {
      this.avgInterestRateOutputChart.destroy();
    }

    this.avgInterestRateOutputChart = new Chart('avgInterestRateOutputChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: '',
          data: [3.5, 3.6, 3.7, 3.8, 3.9, 3.7, 3.8],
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
    // Destroy all charts
    [
      this.fixedLoanCountInputChart,
      this.minInterestRateInputChart,
      this.maxInterestRateInputChart,
      this.avgInterestRateInputChart,
      this.fixedLoanCountOutputChart,
      this.minInterestRateOutputChart,
      this.maxInterestRateOutputChart,
      this.avgInterestRateOutputChart
    ].forEach(chart => {
      if (chart) {
        chart.destroy();
      }
    });
  }

  applyFilterInput(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.inputdataSource.filter = filterValue.trim().toLowerCase();

    if (this.inputdataSource.paginator) {
      this.inputdataSource.paginator.firstPage();
    }
  }

  applyFilterOutput(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.outputDataSource.filter = filterValue.trim().toLowerCase();

    if (this.outputDataSource.paginator) {
      this.outputDataSource.paginator.firstPage();
    }
  }

}
