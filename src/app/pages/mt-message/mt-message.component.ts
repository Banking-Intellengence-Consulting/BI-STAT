import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { CdkScrollable } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MessageCreatorComponent } from 'app/shared/components/message-creator/message-creator.component';

import { RouterLink } from '@angular/router';
import { MessageSidebarMenuComponent } from 'app/shared/components/message-sidebar-menu/message-sidebar-menu.component';

@Component({
    selector: 'app-mt-messages',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatFormFieldModule,
        MatExpansionModule,
        MatIconModule,
        MessageCreatorComponent,
        MatSidenavModule,
        MessageSidebarMenuComponent,
        RouterLink,
        MatButtonModule,
        CdkScrollable,
    ],
    templateUrl: './mt-message.component.html',
    styleUrls: ['./mt-message.component.css'],
})
export class MTMessagesComponent {}
