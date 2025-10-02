import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { SentMtDirectoryComponent } from './sent-mt-directory.component';

export default [
    {
        path: '',
        component: SentMtDirectoryComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Sent MT Messages',
            breadcrumb: 'Sent MT Messages'
        }
    },
] as Routes;
