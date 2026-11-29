import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import {
  ActivatedRouteSnapshot,
  RouteReuseStrategy,
  provideRouter,
  withInMemoryScrolling,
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
      // A new page wipes in (see _base.scss). Switching the language keeps the page, so no wipe.
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          if (prefersReducedMotion() || pageKey(from) === pageKey(to)) transition.skipTransition();
        },
      }),
    ),
    { provide: RouteReuseStrategy, useClass: KeyedRouteReuseStrategy },
    provideClientHydration(),
  ],
};
