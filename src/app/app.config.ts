import { TrailingSlashPathLocationStrategy, LocationStrategy } from '@angular/common';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import {
  ActivatedRouteSnapshot,
  PreloadAllModules,
  RouteReuseStrategy,
  provideRouter,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { prefersReducedMotion } from './core/motion';
import { KeyedRouteReuseStrategy } from './core/reuse';

/** Identifies a page regardless of its language. */
function pageKey(route: ActivatedRouteSnapshot): string {
  while (route.firstChild) route = route.firstChild;
  return `${route.data['reuse'] ?? route.url.join('/')}:${route.params['id'] ?? ''}`;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // New pages open at the top; a #section link scrolls to that section.
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      // The other pages' code is fetched in the background, so opening them is instant.
      withPreloading(PreloadAllModules),
      // A new page fades in (see _base.scss). Switching the language keeps the page as it is.
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          if (prefersReducedMotion() || pageKey(from) === pageKey(to)) transition.skipTransition();
        },
      }),
    ),
    { provide: RouteReuseStrategy, useClass: KeyedRouteReuseStrategy },
    // GitHub Pages serves every page as a folder. Links ending in "/" reach it directly;
    // without it each one would first be redirected.
    { provide: LocationStrategy, useClass: TrailingSlashPathLocationStrategy },
    provideClientHydration(),
  ],
};
