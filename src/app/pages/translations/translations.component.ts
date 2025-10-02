import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MtToMxService } from 'app/shared/services/mt-to-mx.service';
import { TranslationMessageDialogComponent } from '../../shared/components/translation-message-dialog/translation-message-dialog.component';
interface TranslationEntry {
    id: number;
    date: string;
    mtMessage: string;
    mxMessage: string;
}

@Component({
    selector: 'app-translations',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        MatButtonModule,
        CdkScrollable,
    ],
    templateUrl: './translations.component.html',
    styleUrl: './translations.component.css',
})
export class TranslationsComponent implements OnInit {
    mtMessage: string = '';
    mxMessage: string = '';
    translations: TranslationEntry[] = [];
    conversionMode: 'mtToMx' | 'mxToMt' = 'mtToMx'; // Default mode

    constructor(
        private mtToMxService: MtToMxService,
        private dialog: MatDialog
    ) {}

    ngOnInit(): void {
        this.loadTranslations();
    }

    loadTranslations(): void {
        this.mtToMxService.getAllTranslations().subscribe({
            next: (data: any[]) => {
                this.translations = data.map((translation) => ({
                    id: translation.id,
                    date: translation.creationTime, // Map creationTime to date
                    mtMessage: translation.mtMessage,
                    mxMessage: translation.mxMessage,
                }));
                console.log('Translations loaded:', this.translations);
            },
            error: (error: any) => {
                console.error('Error loading translations:', error);
            },
        });
    }

    private formatXml(xml: string): string {
        const PADDING = '  '; // Define the indentation
        const reg = /(>)(<)(\/*)/g;
        let formatted = '';
        let pad = 0;

        // Add line breaks and indentation
        xml = xml.replace(reg, '$1\r\n$2$3');
        xml.split('\r\n').forEach((node) => {
            let indent = 0;
            if (node.match(/.+<\/\w[^>]*>$/)) {
                indent = 0; // No change in indentation for self-closing tags
            } else if (node.match(/^<\/\w/)) {
                pad -= 1; // Decrease indentation for closing tags
            } else if (node.match(/^<\w([^>]*[^/])?>.*$/)) {
                indent = 1; // Increase indentation for opening tags
            } else {
                indent = 0; // No change for text nodes
            }

            formatted += PADDING.repeat(pad) + node + '\r\n';
            pad += indent;
        });

        return formatted.trim(); // Remove trailing spaces
    }

    toggleConversionMode(): void {
        this.conversionMode =
            this.conversionMode === 'mtToMx' ? 'mxToMt' : 'mtToMx';
        // Clear the messages when changing mode
        this.mtMessage = '';
        this.mxMessage = '';
    }

    convertMessage(): void {
        if (this.conversionMode === 'mtToMx') {
            this.convertMtToMx();
        } else {
            this.convertMxToMt();
        }
    }

    convertMtToMx(): void {
        if (!this.mtMessage.trim()) {
            console.error('MT message is empty');
            return;
        }

        this.mtToMxService.convertToIso20022(this.mtMessage).subscribe({
            next: (result: any) => {
                // Format the XML result before displaying it
                const rawXml =
                    typeof result === 'string' ? result : result.text;
                this.mxMessage = this.formatXml(rawXml);
                console.log('Converted XML:', this.mxMessage);
            },
            error: (error: any) => {
                if (error.error && error.error.text) {
                    this.mxMessage = this.formatXml(error.error.text);
                } else {
                    console.error('Error converting to ISO 20022:', error);
                    this.mxMessage =
                        error.error.message || 'Error converting message';
                }
            },
        });
    }

    convertMxToMt(): void {
        if (!this.mxMessage.trim()) {
            console.error('MX message is empty');
            return;
        }

        this.mtToMxService.convertToMt(this.mxMessage).subscribe({
            next: (result: string) => {
                // Result is now directly the MT message string
                this.mtMessage = result;
                console.log('Converted MT:', this.mtMessage);
            },
            error: (error: any) => {
                console.error('Error converting to MT:', error);
                if (typeof error.error === 'string') {
                    // If the error contains a string response
                    this.mtMessage = error.error;
                } else {
                    this.mtMessage =
                        error.message || 'Error converting message';
                }
            },
        });
    }

    saveTranslation(): void {
        if (this.mtMessage.trim() && this.mxMessage.trim()) {
            const translation = {
                creationTime: new Date().toISOString(), // Current system date and time
                mtMessage: this.mtMessage,
                mxMessage: this.mxMessage,
            };

            this.mtToMxService.saveTranslation(translation).subscribe({
                next: () => {
                    console.log('Translation saved successfully');
                    this.translations = [
                        {
                            id: this.translations.length + 1,
                            date: new Date().toISOString().split('T')[0],
                            mtMessage: this.mtMessage,
                            mxMessage: this.mxMessage,
                        },
                        ...this.translations,
                    ];
                    this.mtMessage = '';
                    this.mxMessage = '';
                },
                error: (error: any) => {
                    console.error('Error saving translation:', error);
                },
            });
        } else {
            console.error('MT or MX message is empty');
        }
    }
    viewMtMessage(mtMessage: string): void {
        this.dialog.open(TranslationMessageDialogComponent, {
            width: '600px',
            data: {
                title: 'MT Message',
                message: mtMessage,
            },
        });
    }

    viewMxMessage(mxMessage: string): void {
        this.dialog.open(TranslationMessageDialogComponent, {
            width: '600px',
            data: {
                title: 'MX Message',
                message: mxMessage,
            },
        });
    }
}
