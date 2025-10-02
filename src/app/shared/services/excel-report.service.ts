import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { formatDate } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ExcelReportService {
  async generateReport(sections: any, dashboardElement: HTMLElement) {
    try {
      //console.log('Starting Excel report generation...');
      const workbook = XLSX.utils.book_new();
      
      // Add summary sheet
      if (sections.allSections || sections.messageDistribution) {
        const kpiSection = dashboardElement.querySelector('#kpiSection');
        if (kpiSection) {
          const kpiData = this.extractKPIData(kpiSection);
          const ws = XLSX.utils.json_to_sheet(kpiData);
          XLSX.utils.book_append_sheet(workbook, ws, 'Summary');
        }
      }

      // Add message distribution sheet
      if (sections.allSections || sections.messageDistribution) {
        const mapSection = dashboardElement.querySelector('#mapSection');
        if (mapSection) {
          //console.log('Found map section');
          // Extract table data if exists
          const tableData = this.extractTableData(mapSection);
          const ws = XLSX.utils.json_to_sheet(tableData);
          
          // Add chart
          const chartData = this.extractChartData(mapSection);
          if (chartData) {
            this.addExcelChart(ws, chartData, 'Message Distribution Map', 'bar');
          }
          
          XLSX.utils.book_append_sheet(workbook, ws, 'Message Distribution');
        }
      }

      // Add transaction analysis sheet
      if (sections.allSections || sections.transactionAnalysis) {
        const amountsSection = dashboardElement.querySelector('#amountsSection');
        if (amountsSection) {
          console.log('Found amounts section');
          // Extract table data if exists
          const tableData = this.extractTableData(amountsSection);
          const ws = XLSX.utils.json_to_sheet(tableData);
          
          // Add charts
          const charts = amountsSection.querySelectorAll('highcharts-chart');
          if (charts.length > 0) {
            for (let i = 0; i < charts.length; i++) {
              const chartData = this.extractHighchartsData(charts[i]);
              if (chartData) {
                this.addExcelChart(ws, chartData, `Transaction Analysis ${i + 1}`, 'column');
              }
            }
          }
          
          XLSX.utils.book_append_sheet(workbook, ws, 'Transaction Analysis');
        }
      }

      // Add top clients sheet
      if (sections.allSections || sections.topClients) {
        const topClientsSection = dashboardElement.querySelector('#topClientsSection');
        if (topClientsSection) {
          console.log('Found top clients section');
          // Extract table data
          const tableData = this.extractTableData(topClientsSection);
          const ws = XLSX.utils.json_to_sheet(tableData);
          
          // Add chart
          const chartData = this.extractChartData(topClientsSection);
          if (chartData) {
            this.addExcelChart(ws, chartData, 'Top Clients Analysis', 'bar');
          }
          
          XLSX.utils.book_append_sheet(workbook, ws, 'Top Clients');
        }
      }

      // Add top counterparties sheet
      if (sections.allSections || sections.topCounterparties) {
        const topCounterpartiesSection = dashboardElement.querySelector('#topCounterpartiesSection');
        if (topCounterpartiesSection) {
          console.log('Found top counterparties section');
          // Extract table data
          const tableData = this.extractTableData(topCounterpartiesSection);
          const ws = XLSX.utils.json_to_sheet(tableData);
          
          // Add chart
          const chartData = this.extractChartData(topCounterpartiesSection);
          if (chartData) {
            this.addExcelChart(ws, chartData, 'Top Counterparties Analysis', 'pie');
          }
          
          XLSX.utils.book_append_sheet(workbook, ws, 'Top Counterparties');
        }
      }

      // Add top currencies sheet
      if (sections.allSections || sections.topCurrencies) {
        const topCurrenciesSection = dashboardElement.querySelector('#topCurrenciesSection');
        if (topCurrenciesSection) {
          console.log('Found top currencies section');
          // Extract table data
          const tableData = this.extractTableData(topCurrenciesSection);
          const ws = XLSX.utils.json_to_sheet(tableData);
          
          // Add chart
          const chartData = this.extractChartData(topCurrenciesSection);
          if (chartData) {
            this.addExcelChart(ws, chartData, 'Top Currencies Analysis', 'pie');
          }
          
          XLSX.utils.book_append_sheet(workbook, ws, 'Top Currencies');
        }
      }

      // Add bought/sold sheet
      if (sections.allSections || sections.boughtSold) {
        const boughtSoldSection = dashboardElement.querySelector('#boughtSoldSection');
        if (boughtSoldSection) {
          console.log('Found bought/sold section');
          // Extract table data
          const tableData = this.extractTableData(boughtSoldSection);
          const ws = XLSX.utils.json_to_sheet(tableData);
          
          // Add chart
          const chartData = this.extractChartData(boughtSoldSection);
          if (chartData) {
            this.addExcelChart(ws, chartData, 'Bought/Sold Analysis', 'column');
          }
          
          XLSX.utils.book_append_sheet(workbook, ws, 'Bought Sold Analysis');
        }
      }

      // Add correspondents sheet
      if (sections.allSections || sections.correspondents) {
        const correspondentsSection = dashboardElement.querySelector('#correspondentsSection');
        if (correspondentsSection) {
          console.log('Found correspondents section');
          // Extract table data
          const tableData = this.extractTableData(correspondentsSection);
          const ws = XLSX.utils.json_to_sheet(tableData);
          
          // Add chart
          const chartData = this.extractChartData(correspondentsSection);
          if (chartData) {
            this.addExcelChart(ws, chartData, 'Correspondents Analysis', 'bar');
          }
          
          XLSX.utils.book_append_sheet(workbook, ws, 'Correspondents');
        }
      }

      // Save the Excel file
      const fileName = `Dashboard_Report_${formatDate(new Date(), 'yyyy-MM-dd', 'en-US')}.xlsx`;
      XLSX.writeFile(workbook, fileName);
      console.log('Excel report generated successfully');
    } catch (error) {
      console.error('Error generating Excel:', error);
      throw error;
    }
  }

  private extractKPIData(section: Element): any[] {
    const kpiCards = section.querySelectorAll('.bg-white.rounded-2xl');
    return Array.from(kpiCards).map(card => {
      const title = card.querySelector('h3')?.textContent?.trim() || '';
      const value = card.querySelector('h2')?.textContent?.trim() || '';
      return { Metric: title, Value: value };
    });
  }

  private extractTableData(section: Element): any[] {
    const table = section.querySelector('table');
    if (!table) return [];

    // Get headers from mat-header-cell elements
    const headers = Array.from(table.querySelectorAll('th[mat-header-cell]'))
      .map(th => th.textContent?.trim() || '');

    // Get rows from mat-row elements
    const rows = Array.from(table.querySelectorAll('tr[mat-row]'));

    return rows.map(row => {
      const cells = Array.from(row.querySelectorAll('td[mat-cell]'));
      const rowData: any = {};
      
      cells.forEach((cell, index) => {
        const header = headers[index];
        if (header) {
          // Clean up the cell text and handle special formatting
          let cellText = cell.textContent?.trim() || '';
          
          // Remove any currency symbols and format numbers
          if (cellText.includes('$') || cellText.includes('€') || cellText.includes('£')) {
            cellText = cellText.replace(/[^0-9.,]/g, '');
          }
          
          // Handle percentage values
          if (cellText.includes('%')) {
            cellText = cellText.replace('%', '');
          }
          
          rowData[header] = cellText;
        }
      });
      
      return rowData;
    });
  }

  private extractChartData(section: Element): any {
    const canvas = section.querySelector('canvas');
    if (!canvas) return null;

    // Get the chart instance from the canvas
    const chart = (canvas as any).__chart;
    if (!chart) return null;

    // Extract data from the chart
    const datasets = chart.data.datasets;
    const labels = chart.data.labels;

    return {
      labels,
      datasets: datasets.map((dataset: any) => ({
        label: dataset.label,
        data: dataset.data,
        backgroundColor: dataset.backgroundColor
      }))
    };
  }

  private extractHighchartsData(chartElement: Element): any {
    const chart = (chartElement as any).chart;
    if (!chart) return null;

    return {
      categories: chart.options.xAxis.categories,
      series: chart.options.series.map((series: any) => ({
        name: series.name,
        data: series.data
      }))
    };
  }

  private addExcelChart(worksheet: XLSX.WorkSheet, chartData: any, title: string, type: string) {
    // Add chart data to the worksheet
    const rowCount = Object.keys(worksheet).length;
    const startRow = rowCount + 2;

    // Add title
    worksheet[`A${startRow}`] = { v: title, t: 's' };

    // Add data based on chart type
    if (chartData.labels) {
      // For Chart.js data
      worksheet[`A${startRow + 1}`] = { v: 'Category', t: 's' };
      chartData.datasets.forEach((dataset: any, index: number) => {
        worksheet[`${String.fromCharCode(66 + index)}${startRow + 1}`] = { v: dataset.label, t: 's' };
      });

      chartData.labels.forEach((label: string, rowIndex: number) => {
        worksheet[`A${startRow + 2 + rowIndex}`] = { v: label, t: 's' };
        chartData.datasets.forEach((dataset: any, colIndex: number) => {
          worksheet[`${String.fromCharCode(66 + colIndex)}${startRow + 2 + rowIndex}`] = { v: dataset.data[rowIndex], t: 'n' };
        });
      });
    } else if (chartData.categories) {
      // For Highcharts data
      worksheet[`A${startRow + 1}`] = { v: 'Category', t: 's' };
      chartData.series.forEach((series: any, index: number) => {
        worksheet[`${String.fromCharCode(66 + index)}${startRow + 1}`] = { v: series.name, t: 's' };
      });

      chartData.categories.forEach((category: string, rowIndex: number) => {
        worksheet[`A${startRow + 2 + rowIndex}`] = { v: category, t: 's' };
        chartData.series.forEach((series: any, colIndex: number) => {
          worksheet[`${String.fromCharCode(66 + colIndex)}${startRow + 2 + rowIndex}`] = { v: series.data[rowIndex], t: 'n' };
        });
      });
    }

    // Add chart reference
    worksheet['!ref'] = `A1:${String.fromCharCode(65 + chartData.datasets?.length || chartData.series?.length)}${startRow + 2 + (chartData.labels?.length || chartData.categories?.length)}`;

    // Add chart object
    if (!worksheet['!charts']) worksheet['!charts'] = [];
    worksheet['!charts'].push({
      type,
      title,
      data: {
        labels: chartData.labels || chartData.categories,
        datasets: chartData.datasets || chartData.series
      }
    });
  }
} 