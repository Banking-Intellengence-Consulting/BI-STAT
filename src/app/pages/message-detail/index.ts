import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'message/:type/:id',
    title: 'Message detail',
    loadComponent: async () =>
      (await import('./message-detail.component')).MessageDetailComponent,
  },
];
