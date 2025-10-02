import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'sent-mt-directory',
    title: 'Sent MT Directory',
    loadComponent: async () =>
      (await import('./sent-mt-directory.component')).SentMtDirectoryComponent,
  },
];
