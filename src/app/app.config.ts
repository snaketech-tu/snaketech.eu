import { TrailingSlashPathLocationStrategy, LocationStrategy } from '@angular/common';
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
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
import { PROJECTS } from './core/projects';
import { KeyedRouteReuseStrategy } from './core/reuse';
import { Screen, Way } from './core/screen';

function leaf(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  while (route.firstChild) route = route.firstChild;
  return route;
}

/** Identifies a page regardless of its language. */
function pageKey(route: ActivatedRouteSnapshot): string {
  route = leaf(route);
  return `${route.data['reuse'] ?? route.url.join('/')}:${route.params['id'] ?? ''}`;
}

/**
 * Which way a page change goes, as in a menu: the home page is the top level, every other
 * page lies one level below it. Between projects the order of the grid decides.
 */
function wayOf(from: ActivatedRouteSnapshot, to: ActivatedRouteSnapshot): Way {
  const [a, b] = [leaf(from), leaf(to)];
  const depth = (route: ActivatedRouteSnapshot) => (route.data['reuse'] === 'home' ? 0 : 1);
  if (depth(a) !== depth(b)) return depth(b) > depth(a) ? 'on' : 'back';
  if (a.data['reuse'] === 'project' && b.data['reuse'] === 'project') {
    const index = (route: ActivatedRouteSnapshot) =>
      PROJECTS.findIndex((p) => p.id === route.params['id']);
    return index(b) < index(a) ? 'back' : 'on';
  }
  return 'on';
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
      // A new page comes in behind a sweeping bar, and a project tile flies into the page
      // it opens (see Screen). Switching the language keeps the page as it is.
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          if (prefersReducedMotion() || pageKey(from) === pageKey(to)) {
            transition.skipTransition();
            return;
          }
          const screen = inject(Screen);
          screen.change(transition, wayOf(from, to));
          const target = leaf(to);
          if (target.data['reuse'] === 'project') screen.morph(transition, target.params['id']);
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
