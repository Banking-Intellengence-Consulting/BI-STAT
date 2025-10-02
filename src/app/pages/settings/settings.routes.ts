import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';

import { SettingsComponent } from './settings.component';

export default [
    {
        path: '',
        component: SettingsComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Settings',
            breadcrumb: 'Settings',
        },
    },
] as Routes;
