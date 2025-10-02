import {
    HttpErrorResponse,
    HttpHandlerFn,
    HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export function errorInterceptor(
    request: HttpRequest<unknown>,
    next: HttpHandlerFn
) {
    const router = inject(Router);

    return next(request).pipe(
        catchError((error: HttpErrorResponse) => {
            // Check if it's a CORS error
            if (error.status === 0 && error.error instanceof ProgressEvent) {
                const errorMessage = error.message || '';
                const isSwiftRealmCorsError =
                    errorMessage.includes('Access to XMLHttpRequest') &&
                    errorMessage.includes(
                        'http://localhost:8082/realms/Swift/account'
                    ) &&
                    errorMessage.includes('has been blocked by CORS policy');

                if (isSwiftRealmCorsError) {
                    console.error('Swift Realm CORS Error:', error);
                    router.navigate(['/unlock-session']);
                }
            }
            return throwError(() => error);
        })
    );
}
