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
import { LetterOfCreditAggegatedData, LetterOfCreditCount } from 'app/shared/models/ReportingMessageCount';
import { ReportingService } from 'app/shared/services/reporting.service';

import Highcharts, { XAxisOptions } from 'highcharts';
import { HighchartsChartModule } from 'highcharts-angular';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-letter-of-credit',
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
  templateUrl: './letter-of-credit.component.html',
  styleUrl: './letter-of-credit.component.css',
  providers: [provideNativeDateAdapter()],
})
export class LetterOfCreditComponent implements AfterViewInit {

  private reportingService = inject(ReportingService);
  Highcharts: typeof Highcharts = Highcharts;

  public letterOfCreditCountInput: LetterOfCreditCount = {beneficiaryCount: 0, letterOfCreditApplicant: 0, totalCount: 0};
  public letterOfCreditCountOutput: LetterOfCreditCount = {beneficiaryCount: 0, letterOfCreditApplicant: 0, totalCount: 0};

  public today: Date = new Date();
  private thirtyDaysAgo: Date;
  readonly startDate = new FormControl('');
  readonly endDate = new FormControl(this.today.toISOString());

  @ViewChild(MatTable) inputTable!: MatTable<LetterOfCreditAggegatedData>;
  inputdataSource = new MatTableDataSource<LetterOfCreditAggegatedData>([]);
  @ViewChild(MatTable) outputTable!: MatTable<LetterOfCreditAggegatedData>;
  outputDataSource = new MatTableDataSource<LetterOfCreditAggegatedData>([]);

  @ViewChild('inputPaginator') inputPaginator!: MatPaginator;
  @ViewChild('outputPaginator') outputPaginator!: MatPaginator;
  @ViewChild(MatSort) inputSort!: MatSort;
  @ViewChild(MatSort) outputSort!: MatSort;

  private totalCountInputChart: Chart | undefined;
  private applicantCountInputChart: Chart | undefined;
  private beneficiaryCountInputChart: Chart | undefined;
  private totalCountOutputChart: Chart | undefined;
  private applicantCountOutputChart: Chart | undefined;
  private beneficiaryCountOutputChart: Chart | undefined;

  constructor(private cdr: ChangeDetectorRef) {
    this.thirtyDaysAgo = new Date(this.today);
    this.thirtyDaysAgo.setDate(this.today.getDate() - 1000);
    this.startDate.setValue(this.thirtyDaysAgo.toISOString());
  }

  displayedColumns = [
    'beneficiaryCustomer',
    'applicant',
    'amount',
    'count',
    'currency',
    'field44A',
    'field44E',
    'field44F'
  ];

  letterOfCreditByField44AInput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Letter of credit by Place of receipt'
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
      name: 'Series 1',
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

  letterOfCreditByField44AOutput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Letter of credit by Place of receipt'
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
      name: 'Series 1',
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

  letterOfCreditByField44EInput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Port of Loading/Airport of Departure'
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
      name: 'Series 1',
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

  letterOfCreditByField44EOutput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Port of Loading/Airport of Departure'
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
      name: 'Series 1',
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

  letterOfCreditByField44FInput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Letter of credit by Port of Discharge/Airport of Destination'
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
      name: 'Series 1',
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

  letterOfCreditByField44FOutput: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Letter of credit by Port of Discharge/Airport of Destination'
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
      name: 'Series 1',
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

  ngAfterViewInit() {
    this.thirtyDaysAgo.setDate(this.today.getDate() - 30);
    this.filterDashboard();
    this.initCharts();
    
    // Initialize paginators
    this.inputdataSource.paginator = this.inputPaginator;
    this.outputDataSource.paginator = this.outputPaginator;
    
    // Initialize sorting
    this.inputdataSource.sort = this.inputSort;
    this.outputDataSource.sort = this.outputSort;
  }

  formatDateToISOString(date: string | null): string {
    let parsedDate = new Date(date ?? new Date());
    parsedDate;
    return parsedDate.toISOString();
  }

  filterDashboard() {
    let startDate = this.formatDateToISOString(this.startDate.value);
    let endDate = this.formatDateToISOString(this.endDate.value);

    this.reportingService
      .getLetterOfCreditCount(startDate, endDate, true, false)
      .subscribe((data) => {
        this.letterOfCreditCountInput.totalCount = data.letterOfCredit;
      });
    this.reportingService
      .getLetterOfCreditCount(startDate, endDate, false, true)
      .subscribe((data) => {
        this.letterOfCreditCountOutput.totalCount = data.letterOfCredit;
      });

    this.reportingService
      .getLetterOfCreditApplicantCount(startDate, endDate, true, false)
      .subscribe((data) => {
        this.letterOfCreditCountInput.letterOfCreditApplicant = data.letterOfCreditApplicant;
      });
    this.reportingService
      .getLetterOfCreditApplicantCount(startDate, endDate, false, true)
      .subscribe((data) => {
        this.letterOfCreditCountOutput.letterOfCreditApplicant = data.letterOfCreditApplicant;
      });

    this.reportingService
      .getLetterOfCreditBenificiaryCount(startDate, endDate, true, false)
      .subscribe((data) => {
        this.letterOfCreditCountInput.beneficiaryCount = data.letterOfCreditBeneficiary;
      });
    this.reportingService
      .getLetterOfCreditBenificiaryCount(startDate, endDate, false, true)
      .subscribe((data) => {
        this.letterOfCreditCountOutput.beneficiaryCount = data.letterOfCreditBeneficiary;
      });

    this.reportingService
      .getLetterOfCreditCountByfield44A(startDate, endDate, true, false)
      .subscribe((data) => {
        this.letterOfCreditByField44AInput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Letter of credit by Place of receipt'
          },
          xAxis: {
            categories: Object.keys(data)
          } as XAxisOptions,
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Count',
            type: 'column',
            data: Object.values(data).map((count) => count as number)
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
      .getLetterOfCreditCountByfield44A(startDate, endDate, false, true)
      .subscribe((data) => {
        this.letterOfCreditByField44AOutput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Letter of credit by Place of receipt'
          },
          xAxis: {
            categories: Object.keys(data)
          } as XAxisOptions,
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Count',
            type: 'column',
            data: Object.values(data).map((count) => count as number)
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
      .getLetterOfCreditCountByfield44E(startDate, endDate, true, false)
      .subscribe((data) => {
        this.letterOfCreditByField44EInput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Port of Loading/Airport of Departure'
          },
          xAxis: {
            categories: Object.keys(data)
          } as XAxisOptions,
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Count',
            type: 'column',
            data: Object.values(data).map((count) => count as number)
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
      .getLetterOfCreditCountByfield44E(startDate, endDate, false, true)
      .subscribe((data) => {
        this.letterOfCreditByField44EOutput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Port of Loading/Airport of Departure'
          },
          xAxis: {
            categories: Object.keys(data)
          } as XAxisOptions,
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Count',
            type: 'column',
            data: Object.values(data).map((count) => count as number)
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
      .getLetterOfCreditCountByfield44F(startDate, endDate, true, false)
      .subscribe((data) => {
        this.letterOfCreditByField44FInput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Letter of credit by Port of Discharge/Airport of Destination'
          },
          xAxis: {
            categories: Object.keys(data)
          } as XAxisOptions,
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Count',
            type: 'column',
            data: Object.values(data).map((count) => count as number)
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
      .getLetterOfCreditCountByfield44F(startDate, endDate, false, true)
      .subscribe((data) => {
        this.letterOfCreditByField44FOutput = {
          chart: {
            type: 'bar'
          },
          title: {
            text: 'Letter of credit by Port of Discharge/Airport of Destination'
          },
          xAxis: {
            categories: Object.keys(data)
          } as XAxisOptions,
          yAxis: {
            title: {
              text: 'Values'
            }
          },
          series: [{
            name: 'Count',
            type: 'column',
            data: Object.values(data).map((count) => count as number)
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

      this.reportingService.getLetterOfCreditAggregatedData(startDate, endDate, true, false)
      .subscribe(data => {
        this.inputdataSource.data = data;
        this.inputTable.renderRows();
      })
      this.reportingService.getLetterOfCreditAggregatedData(startDate, endDate, false, true)
      .subscribe(data => {
        this.outputDataSource.data = data;
        this.outputTable.renderRows();
      })
  }

  private initCharts() {
    this.initTotalCountInputChart();
    this.initApplicantCountInputChart();
    this.initBeneficiaryCountInputChart();
    this.initTotalCountOutputChart();
    this.initApplicantCountOutputChart();
    this.initBeneficiaryCountOutputChart();
  }

  private initTotalCountInputChart() {
    if (this.totalCountInputChart) {
      this.totalCountInputChart.destroy();
    }

    this.totalCountInputChart = new Chart('totalCountInputChart', {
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

  private initApplicantCountInputChart() {
    if (this.applicantCountInputChart) {
      this.applicantCountInputChart.destroy();
    }

    this.applicantCountInputChart = new Chart('applicantCountInputChart', {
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

  private initBeneficiaryCountInputChart() {
    if (this.beneficiaryCountInputChart) {
      this.beneficiaryCountInputChart.destroy();
    }

    this.beneficiaryCountInputChart = new Chart('beneficiaryCountInputChart', {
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

  private initTotalCountOutputChart() {
    if (this.totalCountOutputChart) {
      this.totalCountOutputChart.destroy();
    }

    this.totalCountOutputChart = new Chart('totalCountOutputChart', {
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

  private initApplicantCountOutputChart() {
    if (this.applicantCountOutputChart) {
      this.applicantCountOutputChart.destroy();
    }

    this.applicantCountOutputChart = new Chart('applicantCountOutputChart', {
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

  private initBeneficiaryCountOutputChart() {
    if (this.beneficiaryCountOutputChart) {
      this.beneficiaryCountOutputChart.destroy();
    }

    this.beneficiaryCountOutputChart = new Chart('beneficiaryCountOutputChart', {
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

  ngOnDestroy() {
    // Destroy all charts
    [
      this.totalCountInputChart,
      this.applicantCountInputChart,
      this.beneficiaryCountInputChart,
      this.totalCountOutputChart,
      this.applicantCountOutputChart,
      this.beneficiaryCountOutputChart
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
