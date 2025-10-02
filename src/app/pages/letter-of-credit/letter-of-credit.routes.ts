import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';

import { LetterOfCreditComponent } from './letter-of-credit.component';


export default [
    {
        path: '',
        component: LetterOfCreditComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Financial Institution Transfers',
            breadcrumb: 'Financial Institution Transfers',
        },
    },
] as Routes;

