import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { MessagesComponent } from './messages.component';

export default [
    {
        path: '',
        component: MessagesComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'MT',
            breadcrumb: 'Financial Institution Transfers',
            type: 'mt'
        },
    }
] as Routes;

