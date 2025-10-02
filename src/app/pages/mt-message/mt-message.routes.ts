import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { MTMessagesComponent } from './mt-message.component';

export default [
    {
        path: '',
        component: MTMessagesComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'MT Message',
            breadcrumb: 'MT Message'
        }
    },
] as Routes;
