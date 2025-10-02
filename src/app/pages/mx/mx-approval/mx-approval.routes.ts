
import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { MxApprovalComponent } from './mx-approval.component';



export default [
    {
        path: '',
        component: MxApprovalComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Iso 20022 approval center',
            breadcrumb: 'Iso 20022 approval center'
        }
    },
] as Routes;
