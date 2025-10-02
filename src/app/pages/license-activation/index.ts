import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'license-activation',
    title: 'License Activation',
    loadComponent: async () =>
      (await import('./license-activation.component')).LicenseActivationComponent,
  },
];
