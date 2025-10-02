import { Routes } from '@angular/router';
import { PermissionApprovalComponent } from './permission-approval.component';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';

export default [
    {
        path: '',
        component: PermissionApprovalComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Permission Approval',
            breadcrumb: 'Permission Approval'
        }
    },
] as Routes;
