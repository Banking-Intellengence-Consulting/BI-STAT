import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { UserApprovalComponent } from './user-approval.component';

export default [
    {
        path: '',
        component: UserApprovalComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'User Approval',
            breadcrumb: 'User Approval'
        }
    },
] as Routes;
