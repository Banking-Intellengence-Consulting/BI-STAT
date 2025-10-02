import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { DirectoryComponent } from './directory.component';

export default [
    {
        path: '',
        component: DirectoryComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Received MT Messages',
            breadcrumb: 'Received MT Messages'
        }
    },
] as Routes;
