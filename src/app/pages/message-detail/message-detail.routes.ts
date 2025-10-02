import { Routes } from '@angular/router';

export default [
  {
    path: ':type/:id',
    title: 'Message detail',
    loadComponent: async () =>
      (await import('./message-detail.component')).MessageDetailComponent,
  },
] as Routes;
