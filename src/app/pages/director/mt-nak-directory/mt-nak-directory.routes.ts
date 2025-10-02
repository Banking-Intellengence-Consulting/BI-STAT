import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { MtNakDirectoryComponent } from './mt-nak-directory.component';

export default [
    {
        path: '',
        component: MtNakDirectoryComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'MT NAK Messages',
            breadcrumb: 'MT NAK Messages'
        }
    },
] as Routes;
