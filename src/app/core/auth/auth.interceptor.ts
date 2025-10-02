import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandlerFn,
    HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from 'app/core/auth/auth.service';
import { Observable, catchError, from, switchMap, throwError } from 'rxjs';

/**
 * Intercept
 *
 * @param req
 * @param next
 */
export const authInterceptor = (
    req: HttpRequest<unknown>,
    next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
    const authService = inject(AuthService);
    console.log('Intercepting request');

    // Clone the request object
    let newReq = req.clone();

    // Request
    //
    // Get the access token from Keycloak and add it to the request
    return from(authService.getAccessToken()).pipe(
        switchMap(token => {
            if (!token) {
                console.warn('No token available');
                return next(newReq);
            }

            console.log('Token retrieved successfully');
            newReq = req.clone({
                headers: req.headers.set(
                    'Authorization',
                    'Bearer ' + token
                ),
            });

            return next(newReq);
        }),
        catchError((error) => {
            console.error('Error in auth interceptor:', error);
            
            // Catch "401 Unauthorized" responses
            if (error instanceof HttpErrorResponse && error.status === 401) {
                // Sign out
                authService.signOut();
                // Reload the app
                location.reload();
            }

            return throwError(error);
        })
    );
};
