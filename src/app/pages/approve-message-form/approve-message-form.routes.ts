import { Route } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { ApproveMessageFormComponent } from './approve-message-form.component';

const routes: Route[] = [
    {
        path: '',
        component: ApproveMessageFormComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Approve Message Form',
            breadcrumb: 'Approve Message Form',
        },
    },
];

export default routes;
