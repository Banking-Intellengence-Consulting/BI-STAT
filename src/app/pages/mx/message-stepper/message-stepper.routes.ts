
import { Routes } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { MessageStepperComponent } from './message-stepper.component';



export default [
    {
        path: '',
        component: MessageStepperComponent,
        canActivate: [AuthGuard],
        data: {
            title: 'Message Stepper',
            breadcrumb: 'Message Stepper'
        }
    },
] as Routes;
