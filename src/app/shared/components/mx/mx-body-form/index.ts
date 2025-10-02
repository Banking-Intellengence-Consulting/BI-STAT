import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'mx-body-form/:identifier',
    title: 'Mx Body Form',
    loadComponent: async () =>
      (await import('./mx-body-form.component')).MxBodyFormComponent,
  }
];
