import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'notifications',
        title: 'Notifications',
        loadComponent: async () => (await import('./notifications.component')).NotificationsComponent,
    },
];