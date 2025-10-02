import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { SwiftMessage } from 'app/shared/models/swift-message.model';
import { MessageService } from 'app/shared/services/message.service';
import { MtMessageService } from 'app/shared/services/mt-message.service';
import { Subscription } from 'rxjs';

interface SequenceData {
    [key: string]: any;
    [key: `${string}_elements`]: Record<string, string>;
}

interface BodyForm {
    bodyForm: {
        [key: string]: SequenceData;
    };
}

@Component({
    selector: 'app-message-summary',
    templateUrl: './message-summary.component.html',
    styleUrls: ['./message-summary.component.scss'],
    standalone: true,
    imports: [CommonModule, MatCardModule, MatChipsModule, MatButtonModule, MatIconModule],
})
export class MessageSummaryComponent implements OnInit, OnDestroy {
    message: SwiftMessage | null = null;
    formattedMessage = '';
    private subscription: Subscription = new Subscription();
    constructor(
        private readonly messageService: MessageService,
        private readonly cdr: ChangeDetectorRef,
        private readonly mtMessageService: MtMessageService
    ) {}

    ngOnInit(): void {
        this.subscription = this.messageService.currentMessage$.subscribe((message: any) => {
            this.message = message;
            // Remove automatic formatting here
            this.formatMessageForDisplay();
            this.cdr.detectChanges();
        });
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }
    public formatMessageForDisplay(): void {
        this.formattedMessage = this.mtMessageService.formatMessageForDisplay(this.message);
    }

    private hasNonEmptyValues(obj: any): boolean {
        if (!obj || typeof obj !== 'object') return false;
        return Object.values(obj).some((value) => {
            if (typeof value === 'string') {
                return value.trim() !== '';
            }
            if (typeof value === 'object' && value !== null) {
                return this.hasNonEmptyValues(value);
            }
            return value !== null && value !== undefined && value !== '';
        });
    }

    copyToClipboard(): void {
        navigator.clipboard.writeText(this.formattedMessage);
        // In a real app, you would show a toast notification here
    }

    formatStatus(status: string | undefined): string {
        if (!status) return 'Unknown';
        return status.charAt(0).toUpperCase() + status.toLowerCase().slice(1);
    }
}
