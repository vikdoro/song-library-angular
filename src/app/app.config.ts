import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withRouterConfig } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // 'computed': a cancelled browser back leaves the history where it was.
    provideRouter(routes, withRouterConfig({ canceledNavigationResolution: 'computed' })),
  ],
};
