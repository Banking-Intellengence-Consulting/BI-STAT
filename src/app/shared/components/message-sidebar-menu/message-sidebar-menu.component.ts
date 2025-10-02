import { CommonModule } from '@angular/common';
import {
    ChangeDetectorRef,
    Component,
    OnInit,
    ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { FuseVerticalNavigationComponent } from '@fuse/components/navigation';
import { FuseNavigationItem } from '@fuse/components/navigation/navigation.types';
import { MessageService } from 'app/shared/services/message.service';
import { MtMessageService } from 'app/shared/services/mt-message.service';

@Component({
    selector: 'message-sidebar-menu',
    template: `
        <div class="py-10">
            <!-- Add any extra content that might be supplied with the component -->
            <div class="extra-content">
                <ng-content></ng-content>
            </div>

            <!-- Fixed demo sidebar -->
            <div class="mx-6 text-3xl font-bold tracking-tighter">
                SWIFT Messages
            </div>
            <fuse-vertical-navigation
                [appearance]="'default'"
                [navigation]="menuData"
                [inner]="true"
                [mode]="'side'"
                [name]="'message-navigation'"
                [opened]="true"
                (navigationItemClicked)="onNavigationItemClicked($event)"
            ></fuse-vertical-navigation>
        </div>
    `,
    styles: [
        `
            message-sidebar-menu
                fuse-vertical-navigation
                .fuse-vertical-navigation-wrapper {
                box-shadow: none !important;
            }
        `,
    ],
    encapsulation: ViewEncapsulation.None,
    standalone: true,
    imports: [
        CommonModule,
        FuseVerticalNavigationComponent,
        MatIconModule,
        MatProgressBarModule,
        MatButtonModule,
        FormsModule,
    ],
})
export class MessageSidebarMenuComponent implements OnInit {
    menuData: FuseNavigationItem[];
    templates: any[] = [];
    sentMessages: any[] = [];
    pendingMessages: any[] = [];
    waitingApprovalMessages: any[] = [];
    recentMessages: any[] = [];

    /**
     * Constructor
     */
    constructor(
        private readonly mtMessageService: MtMessageService,
        private readonly messageService: MessageService,
        private readonly router: Router,
        private readonly changeDetectorRef: ChangeDetectorRef
    ) {
        this.initMenuData();
    }

    ngOnInit(): void {
        this.loadMessages();
    }

    /**
     * Initialize the navigation menu structure
     */
    initMenuData(): void {
        this.menuData = [
            {
                id: 'message-actions',
                title: 'Actions',
                type: 'group',
                children: [
                    {
                        id: 'create-message',
                        title: 'Create New Message',
                        type: 'basic',
                        icon: 'heroicons_outline:plus-circle',
                        link: '/message-processing/mt/creation',
                    },
                ],
            },
            {
                id: 'message-templates',
                title: 'Templates',
                type: 'collapsable',
                icon: 'heroicons_outline:document-duplicate',
                children: [],
            },
            {
                id: 'message-templates-draft',
                title: 'Template Drafts',
                type: 'collapsable',
                icon: 'heroicons_outline:document',
                badge: {
                    title: '0',
                    classes: 'px-2 bg-primary text-on-primary rounded-full',
                },
                children: [],
            },
            {
                id: 'message-pending',
                title: 'Waiting for Modification',
                type: 'collapsable',
                icon: 'heroicons_outline:clock',
                badge: {
                    title: '0',
                    classes: 'px-2 bg-warning text-on-warning rounded-full',
                },
                children: [],
            },
            {
                id: 'message-approval',
                title: 'Waiting for Approval',
                type: 'collapsable',
                icon: 'heroicons_outline:check-circle',
                badge: {
                    title: '0',
                    classes: 'px-2 bg-info text-on-info rounded-full',
                },
                children: [],
            },
            {
                id: 'message-sent',
                title: 'Sent Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:paper-airplane',
                badge: {
                    title: '0',
                    classes: 'px-2 bg-success text-on-success rounded-full',
                },
                children: [],
            },
            {
                id: 'message-recent',
                title: 'Recent Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clock',
                children: [],
            },
            {
                type: 'divider',
            },
        ];
    }

    /**
     * Recursively add function attribute to all navigation items
     */
    addFunctionToNavigationItems(items: FuseNavigationItem[]): void {
        if (!items) {
            return;
        }

        items.forEach((item) => {
            // Skip dividers
            if (item.type === 'divider') {
                return;
            }

            // Add click function to basic navigation items
            if (item.type === 'basic') {
                // Set up function for basic items to handle click events
                item.function = (event: any): void => {
                    // If the item has message data in meta, prepare for navigation
                    if (item.meta) {
                        const message = item.meta;

                        // Handle different message types based on status/queue
                        const queue = message.queue?.toUpperCase();
                        const status = message.status?.toUpperCase();

                        // If it's a template, prepare form data
                        if (
                            message.status === 'TEMPLATE' ||
                            message.status === 'Template'
                        ) {
                            this.messageService.resetBody();
                            this.messageService.loadTemplate(
                                message.messageContent
                            );

                            if (
                                message.messageContent?.rawFormValues?.bodyForm
                            ) {
                                this.messageService.setRawFormValues({
                                    bodyForm:
                                        message.messageContent.rawFormValues
                                            .bodyForm,
                                    headerForm:
                                        message.messageContent.headerForm,
                                });
                            }

                            // Navigate to the creation page
                            this.router.navigate([
                                '/message-processing/mt/creation',
                            ]);
                        }
                        // For messages in MODIFICATION_QUEUE, navigate to modify-message-form
                        else if (queue === 'MODIFICATION_QUEUE') {
                            this.router.navigate([
                                '/message-processing/mt/modify-message-form',
                                message.id,
                            ]);
                        }
                        // For messages in APPROVAL_QUEUE, navigate to approve-message-form
                        else if (queue === 'APPROVAL_QUEUE') {
                            this.router.navigate([
                                '/message-processing/mt/approve-message-form',
                                message.id,
                            ]);
                        }
                        // For sent messages, go to view page
                        else if (status === 'SENT') {
                            this.router.navigate([
                                '/message-processing/mt/view',
                                message.id,
                            ]);
                        }
                        // Default view for other cases
                        else {
                            this.router.navigate([
                                '/message-processing/mt/view',
                                message.id,
                            ]);
                        }
                    }
                };
            }

            // Process collapsable items
            else if (item.type === 'collapsable') {
                // Add expand/collapse functionality
                item.function = (event: any): void => {
                    // Toggle expanded state if needed
                    if (item.badge && item.children) {
                        item.badge.title = item.children.length.toString();
                    }
                };
            }

            // Process group items
            else if (item.type === 'group') {
                // Add any group-specific functionality
                item.function = (event: any): void => {
                    console.log('Processing group item:', item.id);
                    // Group items typically just organize other items
                    // But we could add custom behavior here if needed
                };
            }

            // Process children recursively if they exist
            if (item.children && Array.isArray(item.children)) {
                this.addFunctionToNavigationItems(item.children);
            }
        });
    }

    /**
     * Load all message types
     */
    loadMessages(): void {
        // Create promises for all data loading operations
        const promises = [
            this.loadTemplatesPromise(),
            this.loadTemplateDraftsPromise(),
            this.loadPendingMessagesPromise(),
            this.loadWaitingApprovalMessagesPromise(),
            this.loadSentMessagesPromise(),
            this.loadRecentMessagesPromise(),
        ];

        // Wait for all message loading operations to complete
        Promise.all(promises)
            .then(() => {
                this.addFunctionToNavigationItems(this.menuData);
                // Force menu refresh
                this.menuData = [...this.menuData];
                // Force change detection
                this.changeDetectorRef.markForCheck();
                this.changeDetectorRef.detectChanges();
            })
            .catch((error) => {
                console.error('Error loading message data:', error);
            });
    }

    /**
     * Create promise for loading templates
     */
    loadTemplatesPromise(): Promise<any> {
        return new Promise((resolve) => {
            this.loadTemplates(resolve);
        });
    }

    /**
     * Create promise for loading template drafts
     */
    loadTemplateDraftsPromise(): Promise<any> {
        return new Promise((resolve) => {
            this.mtMessageService.getTemplates().subscribe({
                next: (templates) => {
                    const templateDrafts = templates.filter(
                        (template) => template.status === 'TEMPLATE'
                    );
                    this.updateNavigationItems(
                        'message-templates-draft',
                        templateDrafts
                    );
                    // Update badge count
                    this.updateBadgeCount(
                        'message-templates-draft',
                        templateDrafts.length
                    );
                    resolve(templateDrafts);
                },
                error: (error) => {
                    console.error('Error loading template drafts:', error);
                    resolve([]);
                },
            });
        });
    }

    /**
     * Create promise for loading pending messages
     */
    loadPendingMessagesPromise(): Promise<any> {
        return new Promise((resolve) => {
            this.mtMessageService
                .getMessagesByQueue('MODIFICATION_QUEUE')
                .subscribe({
                    next: (pendingMessages) => {
                        this.pendingMessages = pendingMessages;
                        this.updateNavigationItems(
                            'message-pending',
                            pendingMessages
                        );
                        // Update badge count
                        this.updateBadgeCount(
                            'message-pending',
                            pendingMessages.length
                        );
                        resolve(pendingMessages);
                    },
                    error: (error) => {
                        console.error('Error loading pending messages:', error);
                        resolve([]);
                    },
                });
        });
    }

    /**
     * Create promise for loading waiting approval messages
     */
    loadWaitingApprovalMessagesPromise(): Promise<any> {
        return new Promise((resolve) => {
            this.mtMessageService
                .getMessagesByQueue('APPROVAL_QUEUE')
                .subscribe({
                    next: (approvalMessages) => {
                        this.waitingApprovalMessages = approvalMessages;
                        this.updateNavigationItems(
                            'message-approval',
                            approvalMessages
                        );
                        // Update badge count
                        this.updateBadgeCount(
                            'message-approval',
                            approvalMessages.length
                        );
                        resolve(approvalMessages);
                    },
                    error: (error) => {
                        console.error(
                            'Error loading approval messages:',
                            error
                        );
                        resolve([]);
                    },
                });
        });
    }

    /**
     * Create promise for loading sent messages
     */
    loadSentMessagesPromise(): Promise<any> {
        return new Promise((resolve) => {
            this.mtMessageService.getSentMessages().subscribe({
                next: (sentMessages) => {
                    this.sentMessages = sentMessages;
                    this.updateNavigationItems('message-sent', sentMessages);
                    // Update badge count
                    this.updateBadgeCount('message-sent', sentMessages.length);
                    resolve(sentMessages);
                },
                error: (error) => {
                    console.error('Error loading sent messages:', error);
                    resolve([]);
                },
            });
        });
    }

    /**
     * Create promise for loading recent messages
     */
    loadRecentMessagesPromise(): Promise<any> {
        return new Promise((resolve) => {
            this.mtMessageService.getRecentMessages().subscribe({
                next: (recentMessages) => {
                    this.recentMessages = recentMessages;
                    this.updateNavigationItems(
                        'message-recent',
                        recentMessages
                    );
                    resolve(recentMessages);
                },
                error: (error) => {
                    console.error('Error loading recent messages:', error);
                    resolve([]);
                },
            });
        });
    }

    /**
     * Load template messages
     */
    loadTemplates(callback?: Function): void {
        this.mtMessageService.getTemplates().subscribe({
            next: (templates) => {
                this.templates = templates;
                this.updateNavigationItems('message-templates', templates);
                if (callback) {
                    callback();
                }
            },
            error: (error) => {
                console.error('Error loading templates:', error);
                if (callback) {
                    callback();
                }
            },
        });
    }

    /**
     * Load template draft messages
     */
    loadTemplateDrafts(): void {
        this.mtMessageService.getTemplates().subscribe({
            next: (templates) => {
                const templateDrafts = templates.filter(
                    (template) => template.status === 'TEMPLATE'
                );
                this.updateNavigationItems(
                    'message-templates-draft',
                    templateDrafts
                );
                // Update badge count
                this.updateBadgeCount(
                    'message-templates-draft',
                    templateDrafts.length
                );
            },
            error: (error) => {
                console.error('Error loading template drafts:', error);
            },
        });
    }

    /**
     * Load messages waiting for modification
     */
    loadPendingMessages(): void {
        this.mtMessageService
            .getMessagesByQueue('MODIFICATION_QUEUE')
            .subscribe({
                next: (pendingMessages) => {
                    this.pendingMessages = pendingMessages;
                    this.updateNavigationItems(
                        'message-pending',
                        pendingMessages
                    );
                    // Update badge count
                    this.updateBadgeCount(
                        'message-pending',
                        pendingMessages.length
                    );
                },
                error: (error) => {
                    console.error('Error loading pending messages:', error);
                },
            });
    }

    /**
     * Load messages waiting for approval
     */
    loadWaitingApprovalMessages(): void {
        this.mtMessageService.getMessagesByQueue('APPROVAL_QUEUE').subscribe({
            next: (approvalMessages) => {
                this.waitingApprovalMessages = approvalMessages;
                this.updateNavigationItems(
                    'message-approval',
                    approvalMessages
                );
                // Update badge count
                this.updateBadgeCount(
                    'message-approval',
                    approvalMessages.length
                );
            },
            error: (error) => {
                console.error('Error loading approval messages:', error);
            },
        });
    }

    /**
     * Load sent messages
     */
    loadSentMessages(): void {
        this.mtMessageService.getSentMessages().subscribe({
            next: (sentMessages) => {
                this.sentMessages = sentMessages;
                this.updateNavigationItems('message-sent', sentMessages);
                // Update badge count
                this.updateBadgeCount('message-sent', sentMessages.length);
            },
            error: (error) => {
                console.error('Error loading sent messages:', error);
            },
        });
    }

    /**
     * Load recent messages (most recent from all categories)
     */
    loadRecentMessages(): void {
        this.mtMessageService.getRecentMessages().subscribe({
            next: (recentMessages) => {
                this.recentMessages = recentMessages;
                this.updateNavigationItems('message-recent', recentMessages);
            },
            error: (error) => {
                console.error('Error loading recent messages:', error);
            },
        });
    }

    /**
     * Update navigation items for a specific category
     */
    updateNavigationItems(categoryId: string, messages: any[]): void {
        // Find the category in the menu
        const category = this.findNavigationItemById(categoryId);
        if (!category) {
            return;
        }

        // Clear existing children
        category.children = [];

        // Add message items
        messages.forEach((message) => {
            const messageType =
                message.messageContent?.headerForm?.messageType || 'Unknown';
            const typeDescription =
                message.messageContent?.headerForm?.typeDescription ||
                'Message';

            category.children.push({
                id: `${categoryId}-${message.id}`,
                title: `${messageType} - ${typeDescription}`,
                subtitle: new Date(message.creationTime).toLocaleString(),
                type: 'basic',
                meta: message,
            });
        });

        // Force menu refresh
        this.menuData = [...this.menuData];
    }

    /**
     * Update badge count for a navigation item
     */
    updateBadgeCount(itemId: string, count: number): void {
        const item = this.findNavigationItemById(itemId);
        if (item && item.badge) {
            item.badge.title = count.toString();

            // Force menu refresh by creating a new array reference
            this.menuData = [...this.menuData];

            // Explicitly tell Angular to detect the changes
            this.changeDetectorRef.markForCheck();

            // For components using OnPush change detection strategy
            // this forces an immediate change detection cycle
            this.changeDetectorRef.detectChanges();
        }
    }

    /**
     * Find a navigation item by ID
     */
    findNavigationItemById(id: string): FuseNavigationItem | null {
        for (const item of this.menuData) {
            if (item.id === id) {
                return item;
            }
            if (item.children) {
                for (const child of item.children) {
                    if (child.id === id) {
                        return child;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Handle navigation item click
     */
    onNavigationItemClicked(event: any): void {
        if (!event || !event.item) {
            console.warn('Invalid navigation event received', event);
            return;
        }
        if (event.item && event.item.meta) {
            const message = event.item.meta;
            if (
                message.status === 'TEMPLATE' ||
                message.status === 'Template'
            ) {
                // If it's a template, load the template and navigate to creation form
                if (message.messageContent) {
                    // Reset the form first
                    this.messageService.resetBody();

                    // Load the template data
                    this.messageService.loadTemplate(message.messageContent);

                    // Update the form with template values
                    if (message.messageContent.rawFormValues?.bodyForm) {
                        this.messageService.setRawFormValues({
                            bodyForm:
                                message.messageContent.rawFormValues.bodyForm,
                            headerForm: message.messageContent.headerForm,
                        });
                    }

                    // Navigate to the creation page with the template loaded
                    this.router.navigate(['/message-processing/mt/creation']);
                }
            } else {
                // For all other messages, check their specific queue/status and redirect accordingly
                const queue = message.queue?.toUpperCase();
                const status = message.status?.toUpperCase();

                if (queue === 'MODIFICATION_QUEUE') {
                    this.router.navigate([
                        '/message-processing/mt/modify-message-form',
                        message.id,
                    ]);
                } else if (queue === 'APPROVAL_QUEUE') {
                    this.router.navigate([
                        '/message-processing/mt/approve-message-form',
                        message.id,
                    ]);
                } else if (status === 'SENT') {
                    // For sent messages, go to details view
                    this.router.navigate([
                        '/message-processing/mt/view',
                        message.id,
                    ]);
                } else {
                    // Default navigation for all other cases
                    this.router.navigate([
                        '/message-processing/mt/view',
                        message.id,
                    ]);
                }
            }
        }

        // Handle create new message action
        if (event.item && event.item.id === 'create-message') {
            this.messageService.resetBody();

            // Clear any form validation errors
            this.messageService.clearFormValidationErrors();

            // Reset the header form and any other form values to default state
            this.messageService.updateMessage({
                header: {
                    category: '',
                    messageType: '',
                    Mreference: '',
                    sender: '',
                    receiver: '',
                    priority: 'Normal',
                    uetr: '',
                    finOption: 'standard',
                    deliveryOption: 'none',
                    userPde: '',
                    mur: '',
                    slaId: '',
                    typeDescription: '',
                },
                rawFormValues: {
                    bodyForm: {},
                    headerForm: {},
                },
                status: 'PENDING',
            });

            // Force Angular's change detection
            this.changeDetectorRef.detectChanges();
            // Navigate to create message page
            this.router.navigate(['/message-processing/mt/creation']);
        }
    }
}
