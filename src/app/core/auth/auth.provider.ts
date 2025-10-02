import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { APP_INITIALIZER, EnvironmentProviders, Provider } from '@angular/core';
import { authInterceptor } from 'app/core/auth/auth.interceptor';
import { KeycloakService } from './keycloak.service';

function initializeKeycloak(
    keycloakService: KeycloakService
): () => Promise<void> {
    return async () => {
        try {
            await keycloakService.init();
            console.log('Keycloak initialized successfully in app.config.');
        } catch (error) {
            console.error('Keycloak initialization failed', error);
        }
    };
}
export const provideAuth = (): Array<Provider | EnvironmentProviders> => {
    return [
        {
            provide: APP_INITIALIZER,
            useFactory: initializeKeycloak,
            multi: true,
            deps: [KeycloakService],
        },
        KeycloakService,
        // provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClient()
    ];
};
