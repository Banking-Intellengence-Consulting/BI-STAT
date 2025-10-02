import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'messages/:type',
    title: 'Messages',
    loadComponent: async () =>
      (await import('./messages.component')).MessagesComponent,
  },
];
