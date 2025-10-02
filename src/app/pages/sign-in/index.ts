import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'sign-in',
        title: 'Authentication',
        loadComponent: async () => (await import('./sign-in.component')).SignInComponent,
    },
];