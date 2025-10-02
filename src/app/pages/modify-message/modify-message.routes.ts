import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { ModifyMessageComponent } from './modify-message.component';

export default [
    {
        path: '',
        component: ModifyMessageComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Modify Message',
            breadcrumb: 'Modify Message',
        },
    },
] as Routes;
