
import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { MxModificationComponent } from './mx-modification.component';



export default [
    {
        path: '',
        component: MxModificationComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'ISO 20022 Modification',
            breadcrumb: 'ISO 20022 Modification'
        }
    },
] as Routes;
