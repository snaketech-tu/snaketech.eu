import { Routes } from '@angular/router';
import { OLD_SEGMENTS, SEGMENTS } from './core/paths';

/**
 * Every page exists in German (root) and English (/en). Both render the same component;
 * `reuse` keeps it alive when only the language changes. Each page's code is its own file,
 * so a visitor only downloads the page they open; the rest follows once the page is idle.
 *
 * Keep each `import()` written out inside its route: the build reads them there to put a
 * preload link for the page's code into the prerendered HTML.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
    data: { reuse: 'home' },
  },
  {
    path: 'en',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
    data: { reuse: 'home' },
  },
  {
    path: `${SEGMENTS.project}/:id`,
    loadComponent: () => import('./pages/project/project').then((m) => m.ProjectPage),
    data: { reuse: 'project' },
  },
  {
    path: `en/${SEGMENTS.project}/:id`,
    loadComponent: () => import('./pages/project/project').then((m) => m.ProjectPage),
    data: { reuse: 'project' },
  },
  {
    path: SEGMENTS.legal,
    loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage),
    data: { reuse: 'legal' },
  },
  {
    path: `en/${SEGMENTS.legal}`,
    loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage),
    data: { reuse: 'legal' },
  },
  {
    path: SEGMENTS.privacy,
    loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage),
    data: { reuse: 'privacy' },
  },
  {
    path: `en/${SEGMENTS.privacy}`,
    loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage),
    data: { reuse: 'privacy' },
  },
  // old German addresses
  { path: 'projekte/:id', redirectTo: `/${OLD_SEGMENTS.projekte}/:id` },
  { path: 'impressum', redirectTo: `/${OLD_SEGMENTS.impressum}` },
  { path: 'datenschutz', redirectTo: `/${OLD_SEGMENTS.datenschutz}` },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
