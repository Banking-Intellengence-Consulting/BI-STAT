import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { ForeignExchangeComponent } from './foreign-exchange.component';



export default [
    {
        path: '',
        component: ForeignExchangeComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Financial Institution Transfers',
            breadcrumb: 'Financial Institution Transfers',
        },
    },
] as Routes;

