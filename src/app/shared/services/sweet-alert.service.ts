import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
    providedIn: 'root',
})
export class SweetAlertService {
    success(title: string, text?: string): void {
        Swal.fire({
            icon: 'success',
            title,
            text,
            confirmButtonText: 'OK',
        });
    }

    error(title: string, text?: string): void {
        Swal.fire({
            icon: 'error',
            title,
            text,
            confirmButtonText: 'OK',
        });
    }

    confirm(title: string, text: string): Promise<any> {
        return Swal.fire({
            title,
            text,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes',
            cancelButtonText: 'No',
        });
    }
}
