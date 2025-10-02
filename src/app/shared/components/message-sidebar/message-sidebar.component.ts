import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { Router } from '@angular/router';
import { MessageService } from 'app/shared/services/message.service';
import { MtMessageService } from 'app/shared/services/mt-message.service';

@Component({
    selector: 'app-message-sidebar',
    templateUrl: './message-sidebar.component.html',
    styleUrls: ['./message-sidebar.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatListModule,
        MatButtonToggleModule,
        MatExpansionModule,
        FormsModule,
    ],
})
export class MessageSidebarComponent implements OnInit {
    messages: any[] = [];
    selectedFilter = 'templates';

    constructor(
        private mtMessageService: MtMessageService,
        private messageService: MessageService,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.loadTemplates();
    }

    loadTemplates(): void {
        this.mtMessageService.getTemplates().subscribe({
            next: (templates) => {
                this.messages = templates;
            },
            error: (error) => {
                console.error('Error loading templates:', error);
            },
        });
    }

    onMessageSelect(template: any): void {
        if (template.status === 'Template') {
            if (template.messageContent) {
                // Reset the form first
                this.messageService.resetBody();

                // Load the template data
                this.messageService.loadTemplate(template.messageContent);

                // Update the form with template values
                if (template.messageContent.rawFormValues?.bodyForm) {
                    this.messageService.setRawFormValues({
                        bodyForm:
                            template.messageContent.rawFormValues.bodyForm,
                        headerForm: template.messageContent.headerForm,
                    });
                }
            }
        }
    }

    getStatusIcon(status: string): string {
        switch (status) {
            case 'Template':
                return 'description';
            case 'validated':
                return 'check_circle';
            case 'ready':
                return 'check_circle';
            case 'sent':
                return 'send';
            default:
                return 'description';
        }
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'Template':
                return 'status-template';
            case 'validated':
                return 'status-validated';
            case 'ready':
                return 'status-ready';
            case 'sent':
                return 'status-sent';
            default:
                return '';
        }
    }
}
