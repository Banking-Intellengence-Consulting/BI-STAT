import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'foreign-exchange',
        title: 'Foreign Exchange Reporting',
        loadComponent: async () => (await import('./foreign-exchange.component')).ForeignExchangeComponent,
    },
];