import { Route } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { ModifyMessageFormComponent } from './modify-message-form.component';

const routes: Route[] = [
    {
        path: '',
        component: ModifyMessageFormComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Modify Message Form',
            breadcrumb: 'Modify Message Form',
        },
    },
];

export default routes;
