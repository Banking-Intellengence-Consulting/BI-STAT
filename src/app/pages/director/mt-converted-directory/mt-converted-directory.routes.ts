import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { MtConvertedDirectoryComponent } from './mt-converted-directory.component';

export default [
    {
        path: '',
        component: MtConvertedDirectoryComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Converted received MT Messages',
            breadcrumb: 'Converted received MT Messages'
        }
    },
] as Routes;
