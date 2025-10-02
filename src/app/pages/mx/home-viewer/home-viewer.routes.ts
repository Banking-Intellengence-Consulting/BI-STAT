
import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { HomeViewerComponent } from './home-viewer.component';



export default [
    {
        path: '',
        component: HomeViewerComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Home Viewer',
            breadcrumb: 'Home Viewer'
        }
    },
] as Routes;
