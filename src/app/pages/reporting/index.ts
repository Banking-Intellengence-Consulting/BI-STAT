import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'financial-institution-transfers',
        title: 'Financial Institution Transfers Reporting',
        loadComponent: async () => (await import('./reporting.component')).ReportingComponent,
    },
];