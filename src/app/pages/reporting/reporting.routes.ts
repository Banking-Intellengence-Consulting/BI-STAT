import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { ReportingComponent } from './reporting.component';


export default [
    {
        path: '',
        component: ReportingComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Financial Institution Transfers',
            breadcrumb: 'Financial Institution Transfers',
        },
    },
] as Routes;

