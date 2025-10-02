import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatDate } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class PdfReportService {
  private readonly LOGO_PATH = '/images/logo/BIFinancial_logo_right.png';
  private readonly PRIMARY_COLOR = '#152540';
  private readonly SECONDARY_COLOR = '#27548A';
  private readonly ACCENT_COLOR = '#6497b1';
  private readonly BACKGROUND_COLOR = '#f8fafc';
  private readonly GRADIENT_START = '#152540';
  private readonly GRADIENT_END = '#27548A';
  private readonly CHART_COLORS = ['#304674', '#98bad5', '#c6d3e3', '#b2cbde', '#d8e1e8'];

  async generateReport(sections: any, dashboardElement: HTMLElement) {
    try {
      console.log('Starting PDF generation...');
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;

      // Add cover page
      await this.addCoverPage(doc, pageWidth, pageHeight, margin);
      doc.addPage();

      // Add table of contents
      await this.addTableOfContents(doc, sections, pageWidth, pageHeight, margin);
      doc.addPage();

      // Add summary section
      await this.addSummarySection(doc, dashboardElement, pageWidth, pageHeight, margin);
      doc.addPage();

      // Generate each selected section
      if (sections.allSections || sections.messageDistribution) {
        await this.addSection(doc, dashboardElement, '#mapSection', pageWidth, pageHeight, margin);
        doc.addPage();
      }

      if (sections.allSections || sections.transactionAnalysis) {
        await this.addSection(doc, dashboardElement, '#amountsSection', pageWidth, pageHeight, margin);
        doc.addPage();
      }

      if (sections.allSections || sections.topClients) {
        await this.addSection(doc, dashboardElement, '#topClientsSection', pageWidth, pageHeight, margin);
        doc.addPage();
      }
      if (sections.allSections || sections.topCounterparties) {
        await this.addSection(doc, dashboardElement, '#topCounterpartiesSection', pageWidth, pageHeight, margin);
        doc.addPage();
      }
      if (sections.allSections || sections.topCurrencies) {
        await this.addSection(doc, dashboardElement, '#topCurrenciesSection', pageWidth, pageHeight, margin);
        doc.addPage();
      }
      if (sections.allSections || sections.boughtSold) {
        await this.addSection(doc, dashboardElement, '#boughtSoldSection', pageWidth, pageHeight, margin);
        doc.addPage();
      }
      if (sections.allSections || sections.correspondents) {
        await this.addSection(doc, dashboardElement, '#correspondentsSection', pageWidth, pageHeight, margin);
      }

      // Save the PDF
      const fileName = `Dashboard_Report_${formatDate(new Date(), 'yyyy-MM-dd', 'en-US')}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  }

  private async addCoverPage(doc: jsPDF, pageWidth: number, pageHeight: number, margin: number) {
    // Create modern gradient background
    const gradient = doc.setFillColor(this.GRADIENT_START);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Add modern accent line
    doc.setDrawColor(255, 255, 255, 0.1);
    doc.setLineWidth(40);
    doc.line(0, pageHeight * 0.3, pageWidth, pageHeight * 0.3);

    // Add logo with modern styling in the horizontal line
    try {
      const logo = await this.loadImage(this.LOGO_PATH);
      const logoWidth = 80;
      const logoHeight = (logo.height * logoWidth) / logo.width;
      // Position logo in the center of the horizontal line
      doc.addImage(logo, 'PNG', pageWidth / 2 - logoWidth / 2, pageHeight * 0.3 - logoHeight/2, logoWidth, logoHeight);
    } catch (error) {
      console.warn('Could not load logo:', error);
    }

    // Add modern title with enhanced typography
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(42);
    doc.setFont('helvetica', 'bold');
    doc.text('Comprehensive', pageWidth / 2, pageHeight * 0.6, { align: 'center' });
    
    doc.setFontSize(38);
    doc.setFont('helvetica', 'normal');
    doc.text('Analysis Report', pageWidth / 2, pageHeight * 0.6 + 35, { align: 'center' });

    // Add subtle decorative elements
    doc.setDrawColor(255, 255, 255, 0.1);
    doc.setLineWidth(2);
    doc.line(pageWidth * 0.3, pageHeight * 0.6 + 40, pageWidth * 0.7, pageHeight * 0.6 + 40);

    // Add modern date with icon
    doc.setFontSize(16);
    const currentDate = formatDate(new Date(), 'MMMM d, yyyy', 'en-US');
    doc.text(`Generated on ${currentDate}`, pageWidth / 2, pageHeight - margin, { align: 'center' });

    // Add modern page number
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255, 0.7);
    doc.text('01', pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  private async addTableOfContents(doc: jsPDF, sections: any, pageWidth: number, pageHeight: number, margin: number) {
    // Add modern background
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Add modern header
    doc.setFillColor(this.PRIMARY_COLOR);
    doc.rect(0, 0, pageWidth, 80, 'F');

    // Add title with modern styling
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(36);
    doc.setFont('helvetica', 'bold');
    doc.text('Contents', margin, margin + 30);

    let yOffset = margin + 100;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');

    const sectionsList = [
      { title: 'Executive Summary', included: true },
      { title: 'Message Distribution', included: sections.allSections || sections.messageDistribution },
      { title: 'Transaction Analysis', included: sections.allSections || sections.transactionAnalysis },
      { title: 'Top 20 Clients Analysis', included: sections.allSections || sections.topClients },
      { title: 'Top 20 Counterparties Overview', included: sections.allSections || sections.topCounterparties },
      { title: 'Currency Distribution Analysis', included: sections.allSections || sections.topCurrencies },
      { title: 'Bought/Sold Currency Analysis', included: sections.allSections || sections.boughtSold },
      { title: 'Correspondent Banking Overview', included: sections.allSections || sections.correspondents }
    ];

    sectionsList.forEach((section, index) => {
      if (section.included) {
        // Add modern section number
        doc.setFillColor(this.ACCENT_COLOR);
        doc.circle(margin + 6, yOffset + 2, 3, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.text(`${index + 1}`, margin + 6, yOffset + 3, { align: 'center' });
        
        // Add section title
        doc.setTextColor(this.PRIMARY_COLOR);
        doc.setFontSize(6);
        doc.text(section.title, margin + 15, yOffset);
        
        // Add page number with modern styling
        doc.setTextColor(this.ACCENT_COLOR);
        doc.text(`${index + 3}`, pageWidth - margin - 10, yOffset, { align: 'right' });
        
        // Add modern dotted line
        const textWidth = doc.getTextWidth(section.title);
        const dotsStart = margin + 20 + textWidth;
        const dotsEnd = pageWidth - margin - 25;
        const dotSpacing = 4;
        
        for (let x = dotsStart; x < dotsEnd; x += dotSpacing) {
          doc.setFillColor(this.ACCENT_COLOR);
          doc.circle(x, yOffset + 2, 0.4, 'F');
        }
        
        yOffset += 20;
      }
    });

    // Add modern page number
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('02', pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  private async addSummarySection(doc: jsPDF, dashboardElement: HTMLElement, pageWidth: number, pageHeight: number, margin: number) {
    // Add modern background
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Add modern header
    doc.setFillColor(this.PRIMARY_COLOR);
    doc.rect(0, 0, pageWidth, 80, 'F');

    // Add title with modern styling
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Executive Summary', margin, margin + 30);

    // Create KPI cards section
    const kpiSection = dashboardElement.querySelector('#kpiSection');
    if (kpiSection) {
      const kpiCards = kpiSection.querySelectorAll('.bg-white.rounded-2xl');
      const cardWidth = (pageWidth - (3 * margin)) / 2;
      const cardHeight = 45;
      let xOffset = margin;
      let yOffset = margin + 100;

      kpiCards.forEach((card, index) => {
        if (index > 0 && index % 2 === 0) {
          yOffset += cardHeight + margin;
          xOffset = margin;
        }

        // Draw modern card with gradient border
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(xOffset, yOffset, cardWidth, cardHeight, 8, 8, 'F');
        
        // Add subtle shadow
        doc.setFillColor(0, 0, 0, 0.05);
        doc.roundedRect(xOffset + 2, yOffset + 2, cardWidth, cardHeight, 8, 8, 'F');

        // Add card content with modern styling
        const title = card.querySelector('h3')?.textContent || '';
        const value = card.querySelector('h2')?.textContent || '';

        doc.setTextColor(this.PRIMARY_COLOR);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(title, xOffset + 15, yOffset + 12);

        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text(value, xOffset + 15, yOffset + 30);

        xOffset += cardWidth + margin;
      });
    }

    // Add modern page number
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('03', pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  private async addSection(doc: jsPDF, dashboardElement: HTMLElement, sectionId: string, pageWidth: number, pageHeight: number, margin: number) {
    // Add modern background
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Add modern header
    doc.setFillColor(this.PRIMARY_COLOR);
    doc.rect(0, 0, pageWidth, 80, 'F');

    const section = dashboardElement.querySelector(sectionId);
    if (!section) {
      console.warn(`Section not found: ${sectionId}`);
      return;
    }

    // Add section title with modern styling
    const title = section.querySelector('h2')?.textContent || '';
    doc.setTextColor(255, 255, 255);
    
    // Adjust title size for specific sections
    if (sectionId === '#correspondentsSection') {
      doc.setFontSize(24);
    } else {
      doc.setFontSize(36);
    }
    
    doc.setFont('helvetica', 'bold');
    doc.text(title, margin, margin + 30);

    // Special handling for transaction analysis section
    if (sectionId === '#amountsSection') {
      const charts = Array.from(section.querySelectorAll('.card'));
      let yOffset = margin + 50;

      // Calculate available height for charts
      const availableHeight = pageHeight - yOffset - margin;
      const chartHeight = (availableHeight - margin) / 2;

      for (const chart of charts) {
        const canvas = await html2canvas(chart as HTMLElement, {
          scale: 2,
          useCORS: true,
          logging: false,
          allowTaint: true,
          backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        const imgWidth = pageWidth - (2 * margin);
        const imgHeight = chartHeight;

        doc.setFillColor(255, 255, 255);
        doc.roundedRect(margin - 5, yOffset - 5, imgWidth + 10, imgHeight + 10, 8, 8, 'F');
        doc.addImage(imgData, 'PNG', margin, yOffset, imgWidth, imgHeight);

        yOffset += imgHeight + margin + 10;
      }
    } else if (sectionId === '#topClientsSection'|| sectionId === '#topCounterpartiesSection' || sectionId === '#correspondentsSection' || sectionId === '#boughtSoldSection') {
      // First capture the table
      const table = section.querySelector('table');
      if (table) {
        const tableCanvas = await html2canvas(table as HTMLElement, {
          scale: 2,
          useCORS: true,
          logging: false,
          allowTaint: true,
          backgroundColor: '#ffffff'
        });

        const tableImgData = tableCanvas.toDataURL('image/png');
        const tableWidth = pageWidth - (2 * margin);
        const tableHeight = (tableCanvas.height * tableWidth) / tableCanvas.width;

        // Add table with modern border and shadow
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(margin - 5, margin + 45, tableWidth + 10, tableHeight + 10, 8, 8, 'F');
        doc.addImage(tableImgData, 'PNG', margin, margin + 50, tableWidth, tableHeight);

        // Add new page for chart
        doc.addPage();
        
        // Add modern header
        doc.setFillColor(this.PRIMARY_COLOR);
        doc.rect(0, 0, pageWidth, 80, 'F');
        
        // Add chart title with modern styling
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(36);
        doc.setFont('helvetica', 'bold');
        doc.text('Visual Analysis', margin, margin + 30);

        // Then capture the chart
        const chart = section.querySelector('canvas');
        if (chart) {
          const chartCanvas = await html2canvas(chart as HTMLElement, {
            scale: 2,
            useCORS: true,
            logging: false,
            allowTaint: true,
            backgroundColor: '#ffffff'
          });

          const chartImgData = chartCanvas.toDataURL('image/png');
          const chartWidth = pageWidth - (2 * margin);
          const chartHeight = (chartCanvas.height * chartWidth) / chartCanvas.width;

          // Add chart with modern border and shadow
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(margin - 5, margin + 45, chartWidth + 10, chartHeight + 10, 8, 8, 'F');
          doc.addImage(chartImgData, 'PNG', margin, margin + 50, chartWidth, chartHeight);
        }
      }
    } else {
      // For other sections, capture the entire content
      const canvas = await html2canvas(section as HTMLElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pageWidth - (2 * margin);
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Add content with modern border and shadow
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin - 5, margin + 45, imgWidth + 10, imgHeight + 10, 8, 8, 'F');
      doc.addImage(imgData, 'PNG', margin, margin + 50, imgWidth, imgHeight);
    }

    // Add modern page number
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`${doc.internal.pages.length}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = '';
      img.onload = () => resolve(img);
      img.onerror = (error) => {
        console.error('Error loading image:', error);
        reject(error);
      };
      img.src = src;
    });
  }
} 