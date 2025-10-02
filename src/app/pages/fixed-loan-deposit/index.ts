import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'fixed-loan-deposit',
        title: 'Fixed Loan and Deposit Confirmation Reporting',
        loadComponent: async () => (await import('./fixed-loan-deposit.component')).FixedLoanDepositComponent,
    },
];