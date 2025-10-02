import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { FixedLoanDepositComponent } from './fixed-loan-deposit.component';



export default [
    {
        path: '',
        component: FixedLoanDepositComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Financial Institution Transfers',
            breadcrumb: 'Financial Institution Transfers',
        },
    },
] as Routes;

