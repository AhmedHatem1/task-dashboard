import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  importProvidersFrom,
  APP_INITIALIZER,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { MatNativeDateModule } from '@angular/material/core';

import { routes } from './app.routes';
import { cacheInterceptor } from './core/interceptors/cache.interceptor';
import { mockBackendInterceptor } from './core/interceptors/mock-backend.interceptor';
import { ApiService } from './core/services/api.service';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

export function initializeApp(api: ApiService) {
  return () => api.initialize();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAnimations(),
    provideHttpClient(withInterceptors([mockBackendInterceptor, cacheInterceptor])),
    importProvidersFrom(MatNativeDateModule),
    provideCharts(withDefaultRegisterables()),
    { provide: APP_INITIALIZER, useFactory: initializeApp, deps: [ApiService], multi: true },
  ],
};
