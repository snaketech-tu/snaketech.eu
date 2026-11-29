import { Routes } from '@angular/router';
import { SEGMENTS } from './core/paths';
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
  { path: `${SEGMENTS.de.project}/:id`, loadComponent: project, data: { reuse: 'project' } },
  { path: `en/${SEGMENTS.en.project}/:id`, loadComponent: project, data: { reuse: 'project' } },
  { path: SEGMENTS.de.legal, loadComponent: legal, data: { reuse: 'legal' } },
  { path: `en/${SEGMENTS.en.legal}`, loadComponent: legal, data: { reuse: 'legal' } },
  { path: SEGMENTS.de.privacy, loadComponent: legal, data: { reuse: 'privacy' } },
  { path: `en/${SEGMENTS.en.privacy}`, loadComponent: legal, data: { reuse: 'privacy' } },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
