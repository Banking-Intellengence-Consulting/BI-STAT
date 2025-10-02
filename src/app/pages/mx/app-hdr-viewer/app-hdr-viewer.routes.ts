
import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { AppHdrViewerComponent } from './app-hdr-viewer.component';


export default [
    {
        path: '',
        component: AppHdrViewerComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'App Header Viewer',
            breadcrumb: 'App Header Viewer'
        }
    },
] as Routes;
