import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { ReceivedDirectoryComponent } from './received-directory.component';

export default [
    {
        path: '',
        component: ReceivedDirectoryComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Received iso 20022 messages',
            breadcrumb: 'Received iso 20022 messages'
        }
    },
] as Routes;
