import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { LogsActivityComponent } from './logs-activity.component';

export default [
    {
        path: '',
        component: LogsActivityComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Approve Message',
            breadcrumb: 'Approve Message',
        },
    },
] as Routes;
