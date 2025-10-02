import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { ApproveMessageComponent } from './approve-message.component';


export default [
    {
        path: '',
        component: ApproveMessageComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Approve Message',
            breadcrumb: 'Approve Message'
        }
    },
] as Routes;
