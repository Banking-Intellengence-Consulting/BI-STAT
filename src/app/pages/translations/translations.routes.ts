import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { TranslationsComponent } from './translations.component';

export default [
    {
        path: '',
        component: TranslationsComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Translations',
            breadcrumb: 'Translations',
        },
    },
] as Routes;
