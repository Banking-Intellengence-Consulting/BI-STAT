import { Component, OnInit } from '@angular/core';
import { MessagesItem } from 'app/shared/models/MinifiedMTMessage';
import { ReportingService } from 'app/shared/services/reporting.service';

import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.css',
})
export class ChartComponent implements OnInit {
  chartdata: MessagesItem[] = [];
  labeldata: number[] = [];
  realdata: number[] = [];
  colordata: string[] = [];

  categoryMTBardata1: string[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  nbcategoryBardata1: number[] = [580, 147, 965, 231, 745, 147, 698, 236, 742];
  hColordata: string[] = [
    '#1e81b0',
    '#eeeee4',
    '#e28743',
    '#eab676',
    '#76b5c5',
    '#21130d',
    '#873e23',
    '#abdbe3',
    '#063970',
  ];

  typeMTBardata: string[] = [
    '103',
    '196',
    '199',
    '202',
    '300',
    '900',
    '910',
    '940',
    '950',
    '400',
  ];
  nbTypeMTBarData: number[] = [
    5500, 1000, 1500, 4000, 2500, 6700, 8400, 1456, 1235, 1785,
  ];
  constructor(private reportingService: ReportingService) {}
  ngOnInit(): void {
    //this.loadchartdata();
  }

  // loadchartdata() {
  //   this.reportingService.loadmessagesdata().subscribe((item) => {
  //     this.chartdata = item;

  //     if (this.chartdata != null) {
  //       this.chartdata = this.chartdata.sort((a, b) => a.year - b.year);

  //       this.chartdata.map((o) => {
  //         this.labeldata.push(o.year);
  //         this.realdata.push(o.amount!);
  //         this.colordata.push(o.colorcode);
  //       });

  //       this.Renderbarchart(
  //         this.categoryMTBardata1,
  //         this.nbcategoryBardata1,
  //         this.hColordata
  //       );
  //       this.Renderbarchart2(
  //         this.typeMTBardata,
  //         this.nbTypeMTBarData,
  //         this.hColordata
  //       );
  //       // this.Renderpiechart(this.labeldata, this.realdata, this.colordata);
  //       // this.Renderdoughnutchart(this.labeldata, this.realdata, this.colordata);
  //       // this.RenderPAchart(this.labeldata, this.realdata, this.colordata);
  //       //this.RenderRadarchart(this.labeldata, this.realdata, this.colordata);
  //       this.Renderlinechart(this.labeldata, this.realdata);
  //       // this.RenderBubblechart();
  //       // this.RenderScatterchart();
  //     }
  //   });
  // }

  prepareDataForBarChart(messages: MessagesItem[]) {
    const messageTypeCounts: { [key: string]: number } = {};

    messages.forEach((message) => {
      const category = message.messageType.slice(0.1);
      if (messageTypeCounts[category]) {
        messageTypeCounts[category]++;
      } else {
        messageTypeCounts[category] = 1;
      }
    });

    this.categoryMTBardata1 = Object.keys(messageTypeCounts);
    this.nbcategoryBardata1 = Object.values(messageTypeCounts);
  }

  Renderbarchart(labeldata: any, valuedata: any, colordata: any) {
    this.Renderchart(labeldata, valuedata, colordata, 'barchart', 'bar', true);
  }
  Renderbarchart2(labeldata: any, valuedata: any, colordata: any) {
    this.Renderchart(labeldata, valuedata, colordata, 'barchart2', 'bar', true);
  }
  Renderpiechart(labeldata: any, valuedata: any, colordata: any) {
    this.Renderchart(labeldata, valuedata, colordata, 'piechart', 'pie');
  }
  Renderdoughnutchart(labeldata: any, valuedata: any, colordata: any) {
    this.Renderchart(
      labeldata,
      valuedata,
      colordata,
      'doughnutchart',
      'doughnut'
    );
  }
  RenderPAchart(labeldata: any, valuedata: any, colordata: any) {
    this.Renderchart(labeldata, valuedata, colordata, 'pachart', 'polarArea');
  }
  RenderRadarchart(labeldata: any, valuedata: any, colordata: any) {
    this.Renderchart(labeldata, valuedata, colordata, 'radarchart', 'radar');
  }
  Renderlinechart(labeldata: any, valuedata: any) {
    this.Renderchart(
      labeldata,
      valuedata,
      ['#1e81b0'],
      'linechart',
      'line',
      false,
      true
    );
  }

  RenderBubblechart() {
    const mychar = new Chart('bubblechart', {
      type: 'bubble',
      data: {
        datasets: [
          {
            label: 'Yearly sales',
            data: [
              {
                x: 20,
                y: 40,
                r: 60,
              },
              {
                x: 30,
                y: 60,
                r: 90,
              },
              {
                x: 3,
                y: 1,
                r: 10,
              },
            ],
            backgroundColor: ['red', 'green', 'yellow'],
          },
        ],
      },
      options: {},
    });
  }
  RenderScatterchart() {
    const mychar = new Chart('scatterchart', {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Yearly sales',
            data: [
              {
                x: 20,
                y: 40,
                r: 60,
              },
              {
                x: 30,
                y: 60,
                r: 90,
              },
              {
                x: 41,
                y: 65,
                r: 85,
              },
              {
                x: 50,
                y: 40,
                r: 47,
              },
              {
                x: 96,
                y: 42,
                r: 36,
              },
              {
                x: 3,
                y: 1,
                r: 10,
              },
            ],
            backgroundColor: ['red', 'green', 'yellow'],
          },
        ],
      },
      options: {},
    });
  }

  Renderchart(
    labeldata: any,
    valuedata: any,
    colordata: any,
    chartid: string,
    charttype: any,
    horizontal: boolean = false,
    fill: boolean = false
  ) {
    const mychar = new Chart(chartid, {
      type: charttype,
      data: {
        labels: labeldata,
        datasets: [
          {
            display: false,
            label: null,
            data: valuedata,
            backgroundColor: colordata,
            fill: fill,
          },
        ],
      },
      options: {
        indexAxis: horizontal ? 'y' : 'x',
        plugins: {
          legend: {
            display: false,
          },
        },

        scales: {
          y: {
            beginAtZero: false,
          },
        },
      },
    });
  }
}
