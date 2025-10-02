import { Clipboard } from '@angular/cdk/clipboard';
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MtToMxService } from 'app/shared/services/mt-to-mx.service';
import DiffMatchPatch from 'diff-match-patch';

// Define the Diff type
type Diff = [number, string];

@Component({
    selector: 'app-message-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatTabsModule,
        MatExpansionModule,
        MatSnackBarModule,
        MatTooltipModule,
    ],
    templateUrl: './message-dialog.component.html',
    styleUrls: ['./message-dialog.component.css'],
})
export class MessageDialogComponent implements OnInit {
    jsonView: string = '';
    xmlView: string = '';
    context: string = '';
    expandedActions: { [key: string]: boolean } = {};
    showFullContent = false;
    private readonly dmp = new DiffMatchPatch();

    constructor(
        public dialogRef: MatDialogRef<MessageDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private readonly mtToMxService: MtToMxService,
        private clipboard: Clipboard,
        private snackBar: MatSnackBar
    ) {
        this.context = data.context ?? '';
        console.log('data', this.data);
    }

    ngOnInit(): void {
        this.generateJsonView();
    }

    generateJsonView(): void {
        this.jsonView = JSON.stringify(this.data, null, 2);
    }

    formatXml(xml: string): string {
        const PADDING = '  ';
        const reg = /(>)(<)(\/*)/g;
        let formatted = '';
        let pad = 0;

        xml = xml.replace(reg, '$1\r\n$2$3');
        xml.split('\r\n').forEach((node) => {
            if (RegExp(/^<\/\w/).exec(node)) {
                pad -= 1;
            } else if (RegExp(/^<\w([^>]*[^/])?>.*$/).exec(node)) {
                formatted += PADDING.repeat(pad) + node + '\r\n';
                pad += 1;
                return;
            }
            formatted += PADDING.repeat(pad) + node + '\r\n';
        });

        return formatted.trim();
    }

    convertToIso20022(): void {
        this.mtToMxService.convertToIso20022(this.data.message).subscribe({
            next: (result: any) => {
                const rawXml =
                    typeof result === 'string' ? result : result.text;
                this.xmlView = this.formatXml(rawXml);
                console.log('Converted XML:', this.xmlView);
            },
            error: (error: any) => {
                if (error.error?.text) {
                    this.xmlView = this.formatXml(error.error.text);
                } else {
                    console.error('Error converting to ISO 20022:', error);
                    this.xmlView = '<e>Error converting message<e>';
                }
            },
        });
    }

    closeDialog(): void {
        this.dialogRef.close();
    }

    approveMessage(): void {
        this.data.status = 'APPROVED';
        this.dialogRef.close({ action: 'approve', message: this.data });
    }

    rejectMessage(): void {
        this.data.status = 'REJECTED';
        this.dialogRef.close({ action: 'reject', message: this.data });
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'APPROVED':
                return 'status-approved';
            case 'REJECTED':
                return 'status-rejected';
            default:
                return 'status-pending';
        }
    }

    parseHistoryAction(actionString: string): {
        action: string;
        performer: string;
        timestamp: Date;
        status: string;
        oldContent?: string;
        details?: string;
    } {
        const parts = actionString.split(', ');
        const action = parts[0].replace('Action: ', '');
        const performer = parts[1].replace('Performed By: ', '');
        const timestamp = new Date(parts[2].replace('Timestamp: ', ''));
        const status = parts[3].replace('Status: ', '');

        // Extract additional details if they exist
        let oldContent, details;
        parts.forEach((part) => {
            if (part.startsWith('OldContent: ')) {
                oldContent = part.replace('OldContent: ', '');
            }
            if (part.startsWith('Details: ')) {
                details = part.replace('Details: ', '');
            }
        });

        return {
            action,
            performer,
            timestamp,
            status,
            oldContent,
            details,
        };
    }

    toggleActionExpansion(timestamp: string): void {
        this.expandedActions[timestamp] = !this.expandedActions[timestamp];
    }

    isActionExpanded(timestamp: string): boolean {
        return !!this.expandedActions[timestamp];
    }

    hasDetailsToShow(action: any): boolean {
        return action.action === 'Content Updated' || action.details;
    }

    getDiffLines(): { type: string; content: string }[] {
        if (!this.data.oldContent) {
            console.warn('No old content available for diff calculation.');
            return [];
        }

        const diffs = this.dmp.diff_main(
            this.data.oldContent,
            this.data.message
        );
        this.dmp.diff_cleanupSemantic(diffs);

        const lines: { type: string; content: string }[] = [];

        diffs.forEach((diff: Diff) => {
            const [type, text] = diff;
            const diffLines = text.split('\n');

            diffLines.forEach((line: string, index: number) => {
                if (line.length === 0 && index === diffLines.length - 1) {
                    return;
                }

                switch (type) {
                    case -1: // Removed
                        lines.push({ type: 'diff-removed', content: line });
                        break;
                    case 1: // Added
                        lines.push({ type: 'diff-added', content: line });
                        break;
                    case 0: // Unchanged
                        lines.push({ type: 'diff-unchanged', content: line });
                        break;
                }
            });
        });
        console.log('Diff lines:', lines);
        return lines;
    }

    toggleView(event: MouseEvent, showFull: boolean): void {
        event.stopPropagation();
        this.showFullContent = showFull;
    }

    copyDiffContent(): void {
        const lines = this.getDiffLines();
        const content = lines.map((line) => line.content).join('\n');
        this.copyToClipboard(content, 'Diff content copied to clipboard');
    }

    copyOldContent(): void {
        if (this.data.oldContent) {
            this.copyToClipboard(
                this.data.oldContent,
                'Previous content copied to clipboard'
            );
        }
    }

    copyCurrentContent(): void {
        if (this.data.message) {
            this.copyToClipboard(
                this.data.message,
                'Current content copied to clipboard'
            );
        }
    }

    private copyToClipboard(text: string, successMessage: string): void {
        this.clipboard.copy(text);
        this.snackBar.open(successMessage, 'Close', {
            duration: 2000,
            horizontalPosition: 'end',
            verticalPosition: 'bottom',
        });
    }
}
