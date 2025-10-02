import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'letter-of-credit',
        title: 'Letter of credit Reporting',
        loadComponent: async () => (await import('./letter-of-credit.component')).LetterOfCreditComponent,
    },
];