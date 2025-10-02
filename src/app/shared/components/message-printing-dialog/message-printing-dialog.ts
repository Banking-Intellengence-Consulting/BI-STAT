import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { jsPDF } from 'jspdf';
import { forkJoin } from 'rxjs';
import { BicService } from '../../services/bic.service';

@Component({
    selector: 'app-message-printing-dialog',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatDialogModule, MatIconModule, MatTooltipModule],
    template: `
        <div class="print-dialog" [class.fullscreen]="isFullscreen">
            <h2 mat-dialog-title class="dialog-title">
                <mat-icon>description</mat-icon>
                Message Print Preview
            </h2>

            <mat-dialog-content>
                <div class="print-content">
                    <!-- Creation Time Section -->
                    <div class="section creation-section">
                        <div class="section-header">
                            <mat-icon>access_time</mat-icon>
                            <h3>Creation Information</h3>
                        </div>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="label">Created On:</span>
                                <span class="value">{{ formatDate(data.creationTime) }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Created By:</span>
                                <span class="value">{{ data.creator ?? 'N/A' }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Instance Section -->
                    <div class="section instance-section">
                        <div class="section-header">
                            <mat-icon>info</mat-icon>
                            <h3>Instance Information</h3>
                        </div>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="label">PDE:</span>
                                <span class="value">{{ data.printableMessage.instance.pde ?? 'N/A' }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Priority:</span>
                                <span class="value">{{ data.printableMessage.instance.priority ?? 'Normal' }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Header Section -->
                    <div class="section header-section">
                        <div class="section-header">
                            <mat-icon>mail</mat-icon>
                            <h3>Header Information</h3>
                        </div>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="label">Category:</span>
                                <span class="value">{{ data.printableMessage.header.category ?? 'N/A' }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Type:</span>
                                <span class="value">{{ data.printableMessage.header.type ?? 'N/A' }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Sender:</span>
                                <span class="value">{{ data.printableMessage.header.sender ?? 'N/A' }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Receiver:</span>
                                <span class="value">{{ data.printableMessage.header.receiver ?? 'N/A' }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">UETR:</span>
                                <span class="value">{{ data.printableMessage.header.uetr ?? 'N/A' }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">FIN Option:</span>
                                <span class="value">{{ data.printableMessage.header.finOption ?? 'N/A' }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Delivery Option:</span>
                                <span class="value">{{ data.printableMessage.header.deliveryOption ?? 'N/A' }}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">MUR:</span>
                                <span class="value">{{ data.printableMessage.header.mur ?? 'N/A' }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Message Body Section -->
                    <div class="section body-section">
                        <div class="section-header">
                            <mat-icon>format_align_left</mat-icon>
                            <h3>Message Body</h3>
                        </div>
                        <div class="message-body">
                            <div *ngFor="let field of data.printableMessage.body" class="field-entry">
                                <div class="field-header">
                                    <strong>:{{ field.fieldTag }}:</strong>
                                    <span class="field-description">{{ field.description }}</span>
                                </div>
                                <div
                                    class="field-content"
                                    [ngClass]="{
                                        'field-object': isObject(field.value),
                                    }"
                                >
                                    <ng-container *ngIf="!isObject(field.value)">
                                        {{ field.value }}
                                    </ng-container>
                                    <ng-container *ngIf="isObject(field.value)">
                                        <div *ngFor="let key of Object.keys(field.value)" class="field-value-item">
                                            <span class="field-key">{{ key }}:</span>
                                            <span class="field-value">{{ field.value[key] }}</span>
                                        </div>
                                    </ng-container>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Message History Section -->
                    <div class="section history-section">
                        <div class="section-header">
                            <mat-icon>history</mat-icon>
                            <h3>Message History</h3>
                        </div>
                        <div class="history-timeline">
                            <div *ngFor="let entry of parsedHistory" class="history-entry">
                                <div class="history-header">
                                    <span class="history-action">{{ entry.action }}</span>
                                    <span class="history-timestamp">{{ entry.timestamp | date: 'medium' }}</span>
                                </div>
                                <div class="history-details">
                                    <span class="history-performer">By: {{ entry.performer }}</span>
                                    <span class="history-status" [ngClass]="'status-' + entry.status.toLowerCase()">
                                        Status: {{ entry.status }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </mat-dialog-content>

            <mat-dialog-actions align="end" class="dialog-actions">
                <div class="action-buttons-container">
                    <button
                        mat-icon-button
                        (click)="toggleFullscreen()"
                        matTooltip="{{ isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen' }}"
                        class="action-button"
                    >
                        <mat-icon>{{ isFullscreen ? 'fullscreen_exit' : 'fullscreen' }}</mat-icon>
                    </button>
                    <button mat-button (click)="exportToPdf()" class="action-button">
                        <mat-icon>download</mat-icon>
                        <span>Export</span>
                    </button>
                    <button
                        mat-raised-button
                        color="primary"
                        (click)="print()"
                        matTooltip="Print Message"
                        class="action-button"
                    >
                        <mat-icon>print</mat-icon>
                        <span>Print</span>
                    </button>
                    <button
                        mat-raised-button
                        color="accent"
                        (click)="sendEmail()"
                        matTooltip="Send via Email"
                        class="action-button"
                    >
                        <mat-icon>email</mat-icon>
                        <span>Email</span>
                    </button>
                    <button mat-button (click)="close()" matTooltip="Close Dialog" class="action-button">
                        <mat-icon>close</mat-icon>
                        <span>Close</span>
                    </button>
                </div>
            </mat-dialog-actions>
        </div>
    `,
    styles: [
        `
            .print-dialog {
                max-width: 500px;
                font-family:
                    'Roboto',
                    'Segoe UI',
                    system-ui,
                    -apple-system,
                    sans-serif;
            }

            .dialog-title {
                display: flex;
                align-items: center;
                gap: 8px;
                color: #0f172a;
                border-bottom: 2px solid #0f172a;
                padding-bottom: 8px;
                font-family:
                    'Roboto',
                    'Segoe UI',
                    system-ui,
                    -apple-system,
                    sans-serif;
                font-weight: 500;
            }

            .print-content {
                padding: 20px;
                border-radius: 8px;
                font-size: 14px;
                line-height: 1.5;
            }

            .section {
                background: white;
                border-radius: 8px;
                padding: 16px;
                margin-bottom: 20px;
            }

            .section-header {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 16px;
                border-bottom: 1px solid #e0e0e0;
                padding-bottom: 8px;
            }

            .section-header h3 {
                color: #0f172a;
                margin: 0;
                font-size: 1.2em;
                font-weight: 500;
            }

            .section-header mat-icon {
                color: #0f172a;
            }

            .info-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                gap: 16px;
            }

            .info-item {
                display: flex;
                align-items: baseline;
                gap: 8px;
            }

            .label {
                font-weight: 500;
                color: #555;
                min-width: 120px;
            }

            .value {
                color: #333;
            }

            .field-entry {
                border: 1px solid #e0e0e0;
                border-radius: 4px;
                margin: 8px 0;
                padding: 12px;
            }

            .field-header {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 8px;
            }

            .field-description {
                color: #666;
                font-style: italic;
            }

            .field-content {
                margin-left: 16px;
                padding: 8px;
                background-color: #f8f9fa;
                border-radius: 4px;
            }

            .field-object {
                display: grid;
                gap: 4px;
            }

            .field-value-item {
                display: flex;
                gap: 8px;
                align-items: baseline;
            }

            .field-key {
                font-weight: 500;
                color: #555;
                min-width: 100px;
            }

            .history-timeline {
                margin-top: 16px;
            }

            .history-entry {
                padding: 12px;
                border-left: 2px solid #0f172a;
                margin-bottom: 16px;
                position: relative;
            }

            .history-entry::before {
                content: '';
                position: absolute;
                left: -5px;
                top: 0;
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #0f172a;
            }

            .history-header {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
            }

            .history-action {
                font-weight: 500;
                color: #333;
            }

            .history-timestamp {
                color: #666;
                font-size: 0.9em;
            }

            .history-details {
                display: flex;
                justify-content: space-between;
                font-size: 0.9em;
            }

            .history-performer {
                color: #555;
            }

            .history-status {
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 0.85em;
            }

            .status-pending {
                background: #fff3e0;
                color: #e65100;
            }

            .status-approved {
                background: #e8f5e9;
                color: #2e7d32;
            }

            .status-rejected {
                background: #ffebee;
                color: #c62828;
            }

            .fullscreen {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                max-width: none !important;
                margin: 0;
                z-index: 9999;
                background: white;
            }

            .fullscreen mat-dialog-content {
                height: calc(100vh - 130px);
                max-height: none;
            }
            .dialog-actions {
                padding: 8px 16px;
                border-top: 1px solid #e0e0e0;
                background: #fafafa;
                min-height: 52px;
                margin: 0;
            }

            .action-buttons-container {
                display: flex;
                align-items: center;
                gap: 8px;
                flex-wrap: nowrap;
                justify-content: flex-end;
                width: 100%;
            }

            .action-button {
                min-width: 0;
                padding: 0 12px;
                height: 36px;
                display: flex;
                align-items: center;
                gap: 4px;
                white-space: nowrap;
            }

            .action-button mat-icon {
                font-size: 20px;
                width: 20px;
                height: 20px;
            }

            @media (max-width: 600px) {
                .action-button span {
                    display: none;
                }

                .action-button {
                    min-width: 36px;
                    padding: 0;
                    width: 36px;
                }
            }

            @media print {
                .print-content {
                    padding: 0;
                    background-color: white;
                }

                .section {
                    box-shadow: none;
                    border: 1px solid #ddd;
                    break-inside: avoid;
                }
            }
        `,
    ],
})
export class MessagePrintingDialogComponent {
    Object = Object;
    parsedHistory: Array<{
        action: string;
        performer: string;
        timestamp: Date;
        status: string;
    }> = [];
    isFullscreen = false;

    constructor(
        public dialogRef: MatDialogRef<MessagePrintingDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private bicService: BicService,
        private keycloakService: KeycloakService
    ) {
        console.log('Dialog Data:', data);
        if (data.history) {
            this.parsedHistory = data.history.map((entry: string) => this.parseHistoryAction(entry));
        }
    }

    isObject(value: any): boolean {
        return typeof value === 'object' && value !== null;
    }

    formatDate(date: string | Date): string {
        if (!date) return 'N/A';
        return new Date(date).toLocaleString();
    }

    async exportToPdf() {
        try {
            // Fetch BIC details for sender and receiver
            console.log('data', this.data);
            let senderBic: string;
            let receiverBic: string;
            if (this.data.messageContent) {
                senderBic = this.data.messageContent.headerForm.sender;
                receiverBic = this.data.messageContent.headerForm.receiver;
            } else {
                senderBic = this.data.header.sender;
                receiverBic = this.data.header.receiver;
            }

            const [senderDetails, receiverDetails] = await forkJoin([
                this.bicService.getBicDetails(senderBic).toPromise(),
                this.bicService.getBicDetails(receiverBic).toPromise(),
            ]).toPromise();
            // Create PDF document

            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 20;
            let yPosition = 20;

            // Add logo using base64 conversion
            const logoWidth = 60;
            const logoHeight = 25;
            const logoBase64 = await this.imageToBase64('   images/logo/BIFinancial_logo_right.png');
            doc.addImage(logoBase64, 'png', margin, yPosition, logoWidth, logoHeight);
            yPosition += logoHeight + 10;

            // Add cover page1
            // Background rectangle
            doc.setFillColor(240, 240, 240);
            doc.rect(0, 0, pageWidth, pageHeight, 'F');

            // Decorative shapes
            doc.setFillColor(0, 51, 102); // Dark blue
            doc.rect(0, 0, pageWidth, 60, 'F');

            // Title
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.text('SWIFT Message Details', pageWidth / 2, 40, { align: 'center' });

            // Subtitle
            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text(`Message Type: ${this.data.printableMessage.header.type}`, pageWidth / 2, 55, { align: 'center' });

            // Reset text color
            doc.setTextColor(0, 0, 0);

            // Add decorative line
            doc.setDrawColor(0, 51, 102);
            doc.setLineWidth(0.5);
            doc.line(margin, 80, pageWidth - margin, 80);

            // Add message details
            yPosition = 100;
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('Message Information', pageWidth / 2, yPosition, { align: 'center' });
            yPosition += 20;

            // Get current user email and current date
            const currentUser = await this.keycloakService.loadUserProfile();
            const currentDate = new Date().toLocaleString();

            // Add creation information in a box
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPosition, pageWidth - margin * 2, 40, 3, 3, 'F');
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.text('Creation Information', margin + 5, yPosition + 10);
            doc.setFont('helvetica', 'normal');
            doc.text(
                `Created On: ${this.data.creationTime ? this.formatDate(this.data.creationTime) : currentDate}`,
                margin + 5,
                yPosition + 20
            );
            doc.text(`Created By: ${this.data.creator ?? currentUser?.email ?? 'N/A'}`, margin + 5, yPosition + 30);
            yPosition += 50;

            // Add instance information in a box
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPosition, pageWidth - margin * 2, 40, 3, 3, 'F');
            doc.setFont('helvetica', 'bold');
            doc.text('Instance Information', margin + 5, yPosition + 10);
            doc.setFont('helvetica', 'normal');
            doc.text(`PDE: ${this.data.printableMessage.instance.pde ?? 'N/A'}`, margin + 5, yPosition + 20);
            doc.text(
                `Priority: ${this.data.printableMessage.instance.priority ?? 'Normal'}`,
                margin + 5,
                yPosition + 30
            );
            yPosition += 50;

            // Add sender details in a box
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPosition, pageWidth - margin * 2, 60, 3, 3, 'F');
            doc.setFont('helvetica', 'bold');
            doc.text('Sender Details', margin + 5, yPosition + 10);
            doc.setFont('helvetica', 'normal');
            if (senderDetails) {
                doc.text(`Institution: ${senderDetails.institutionName}`, margin + 5, yPosition + 20);
                doc.text(`BIC: ${senderDetails.bic}`, margin + 5, yPosition + 30);
                doc.text(`Address: ${senderDetails.address}`, margin + 5, yPosition + 40);
                doc.text(`${senderDetails.city}, ${senderDetails.country}`, margin + 5, yPosition + 50);
            } else {
                doc.text('Sender details not available', margin + 5, yPosition + 20);
            }
            yPosition += 70;

            // Add receiver details in a box
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPosition, pageWidth - margin * 2, 60, 3, 3, 'F');
            doc.setFont('helvetica', 'bold');
            doc.text('Receiver Details', margin + 5, yPosition + 10);
            doc.setFont('helvetica', 'normal');
            if (receiverDetails) {
                doc.text(`Institution: ${receiverDetails.institutionName}`, margin + 5, yPosition + 20);
                doc.text(`BIC: ${receiverDetails.bic}`, margin + 5, yPosition + 30);
                doc.text(`Address: ${receiverDetails.address}`, margin + 5, yPosition + 40);
                doc.text(`${receiverDetails.city}, ${receiverDetails.country}`, margin + 5, yPosition + 50);
            } else {
                doc.text('Receiver details not available', margin + 5, yPosition + 20);
            }
            yPosition += 70;

            // Add message body
            doc.addPage();
            yPosition = 20;

            // Add header for message body
            doc.setFillColor(0, 51, 102);
            doc.rect(0, 0, pageWidth, 40, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.text('Message Body', pageWidth / 2, 25, { align: 'center' });
            doc.setTextColor(0, 0, 0);

            yPosition = 50;
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');

            this.data.printableMessage.body.forEach((field: any, index: number) => {
                // Check if we need a new page
                if (yPosition > pageHeight - 40) {
                    doc.addPage();
                    yPosition = 20;
                }

                // Add field in a box
                const fieldHeight = this.isObject(field.value) ? Object.keys(field.value).length * 10 + 30 : 30;

                doc.setFillColor(245, 245, 245);
                doc.roundedRect(margin, yPosition, pageWidth - margin * 2, fieldHeight, 3, 3, 'F');

                // Field header
                doc.setFont('helvetica', 'bold');
                doc.text(`:${field.fieldTag}: ${field.description}`, margin + 5, yPosition + 10);

                // Field content
                doc.setFont('helvetica', 'normal');
                if (this.isObject(field.value)) {
                    Object.entries(field.value).forEach(([key, value], i) => {
                        doc.text(`  ${key}: ${value}`, margin + 5, yPosition + 20 + i * 10);
                    });
                } else {
                    doc.text(`  ${field.value}`, margin + 5, yPosition + 20);
                }

                yPosition += fieldHeight + 10;
            });

            // Add footer with page numbers
            const totalPages = doc.getNumberOfPages();
            for (let i = 1; i <= totalPages; i++) {
                doc.setPage(i);
                doc.setFontSize(10);
                doc.setTextColor(100, 100, 100);
                doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
            }

            // Save the PDF
            doc.save(`SWIFT_Message_${this.data.printableMessage.header.uetr}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            // You might want to show an error message to the user here
        }
    }

    private async imageToBase64(imagePath: string): Promise<string> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'Anonymous';
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0);
                const dataURL = canvas.toDataURL('image/png');
                resolve(dataURL);
            };
            img.onerror = reject;
            img.src = imagePath;
        });
    }

    private parseHistoryAction(actionString: string): {
        action: string;
        performer: string;
        timestamp: Date;
        status: string;
    } {
        const parts = actionString.split(', ');
        return {
            action: parts[0].replace('Action: ', ''),
            performer: parts[1].replace('Performed By: ', ''),
            timestamp: new Date(parts[2].replace('Timestamp: ', '')),
            status: parts[3].replace('Status: ', ''),
        };
    }

    print(): void {
        window.print();
    }

    sendEmail(): void {
        const subject = `SWIFT Message ${
            this.data.printableMessage.header.type
        } - ${this.data.printableMessage.header.uetr}`;
        const body = this.formatEmailBody();
        const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoLink;
    }

    private formatEmailBody(): string {
        let body = 'SWIFT Message Details\n\n';

        // Creation Information
        body += 'Creation Information:\n';
        body += `Created On: ${this.formatDate(this.data.creationTime)}\n`;
        body += `Created By: ${this.data.creator ?? 'N/A'}\n\n`;
        const printableMessage = this.data.printableMessage;
        // Instance Information
        body += 'Instance Information:\n';
        body += `PDE: ${printableMessage.instance.pde ?? 'N/A'}\n`;
        body += `Priority: ${printableMessage.instance.priority ?? 'Normal'}\n\n`;

        // Header Information
        body += 'Header Information:\n';
        body += `Category: ${printableMessage.header.category ?? 'N/A'}\n`;
        body += `Type: ${printableMessage.header.type ?? 'N/A'}\n`;
        body += `Sender: ${printableMessage.header.sender ?? 'N/A'}\n`;
        body += `Receiver: ${printableMessage.header.receiver ?? 'N/A'}\n`;
        body += `UETR: ${printableMessage.header.uetr ?? 'N/A'}\n`;
        body += `FIN Option: ${printableMessage.header.finOption ?? 'N/A'}\n`;
        body += `Delivery Option: ${printableMessage.header.deliveryOption ?? 'N/A'}\n`;
        body += `MUR: ${printableMessage.header.mur ?? 'N/A'}\n\n`;

        // Message Body
        body += 'Message Body:\n';
        printableMessage.body.forEach((field: any) => {
            body += `\n:${field.fieldTag}: ${field.description}\n`;
            if (this.isObject(field.value)) {
                Object.entries(field.value).forEach(([key, value]) => {
                    body += `  ${key}: ${value}\n`;
                });
            } else {
                body += `  ${field.value}\n`;
            }
        });

        return body;
    }

    toggleFullscreen(): void {
        this.isFullscreen = !this.isFullscreen;
        this.dialogRef.updateSize(this.isFullscreen ? '100vw' : '800px', this.isFullscreen ? '100vh' : 'auto');
    }

    close(): void {
        this.dialogRef.close();
    }
}
