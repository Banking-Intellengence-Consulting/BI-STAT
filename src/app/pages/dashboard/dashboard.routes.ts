import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { DashboardComponent } from './dashboard.component';

export default [
    {
        path: '',
        component: DashboardComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Dashboard',
            breadcrumb: 'Dashboard',
        },
    },
] as Routes;

