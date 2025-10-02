import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { UserManagementComponent } from './user-management.component';

export default [
    {
        path: '',
        component: UserManagementComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'User Management',
            breadcrumb: 'User Management'
        }
    },
] as Routes;
