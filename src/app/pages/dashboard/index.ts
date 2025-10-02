import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'dashboard',
        title: 'Home',
        loadComponent: async () => (await import('./dashboard.component')).DashboardComponent,
    },
];