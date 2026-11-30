import { Routes } from '@angular/router';
import { OLD_SEGMENTS, SEGMENTS } from './core/paths';
import { HomePage } from './pages/home/home';

const project = () => import('./pages/project/project').then((m) => m.ProjectPage);
const legal = () => import('./pages/legal/legal').then((m) => m.LegalPage);

/**
 * Every page exists in German (root) and English (/en). Both render the same component;
 * `reuse` keeps it alive when only the language changes.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomePage, data: { reuse: 'home' } },
  { path: 'en', pathMatch: 'full', component: HomePage, data: { reuse: 'home' } },
  { path: `${SEGMENTS.project}/:id`, loadComponent: project, data: { reuse: 'project' } },
  { path: `en/${SEGMENTS.project}/:id`, loadComponent: project, data: { reuse: 'project' } },
  { path: SEGMENTS.legal, loadComponent: legal, data: { reuse: 'legal' } },
  { path: `en/${SEGMENTS.legal}`, loadComponent: legal, data: { reuse: 'legal' } },
  { path: SEGMENTS.privacy, loadComponent: legal, data: { reuse: 'privacy' } },
  { path: `en/${SEGMENTS.privacy}`, loadComponent: legal, data: { reuse: 'privacy' } },
  // old German addresses
  { path: 'projekte/:id', redirectTo: `/${OLD_SEGMENTS.projekte}/:id` },
  { path: 'impressum', redirectTo: `/${OLD_SEGMENTS.impressum}` },
  { path: 'datenschutz', redirectTo: `/${OLD_SEGMENTS.datenschutz}` },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
