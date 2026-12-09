import { Routes } from '@angular/router';
import { OLD_SEGMENTS, SEGMENTS } from './core/paths';
import { PROJECTS } from './core/projects';

/**
 * Every page exists in English (root) and German (/de). Both render the same component;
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
    path: 'de',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
    data: { reuse: 'home' },
  },
  // retired project pages
  { path: `${SEGMENTS.project}/custom-software`, redirectTo: '/' },
  { path: `de/${SEGMENTS.project}/custom-software`, redirectTo: '/de' },
  { path: `${SEGMENTS.project}/b2b-shop`, redirectTo: '/' },
  { path: `de/${SEGMENTS.project}/b2b-shop`, redirectTo: '/de' },
  // a renamed project: the addresses of its former ids lead to its page
  ...PROJECTS.flatMap((project) =>
    (project.formerIds ?? []).flatMap((former) => [
      {
        path: `${SEGMENTS.project}/${former}`,
        redirectTo: `/${SEGMENTS.project}/${project.id}`,
      },
      {
        path: `de/${SEGMENTS.project}/${former}`,
        redirectTo: `/de/${SEGMENTS.project}/${project.id}`,
      },
    ]),
  ),
  {
    path: `${SEGMENTS.project}/:id`,
    loadComponent: () => import('./pages/project/project').then((m) => m.ProjectPage),
    data: { reuse: 'project' },
  },
  {
    path: `de/${SEGMENTS.project}/:id`,
    loadComponent: () => import('./pages/project/project').then((m) => m.ProjectPage),
    data: { reuse: 'project' },
  },
  {
    path: SEGMENTS.legal,
    loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage),
    data: { reuse: 'legal' },
  },
  {
    path: `de/${SEGMENTS.legal}`,
    loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage),
    data: { reuse: 'legal' },
  },
  {
    path: SEGMENTS.privacy,
    loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage),
    data: { reuse: 'privacy' },
  },
  {
    path: `de/${SEGMENTS.privacy}`,
    loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage),
    data: { reuse: 'privacy' },
  },
  // English once lived below /en
  { path: 'en', pathMatch: 'full', redirectTo: '/' },
  { path: `en/${SEGMENTS.project}/:id`, redirectTo: `/${SEGMENTS.project}/:id` },
  { path: `en/${SEGMENTS.legal}`, redirectTo: `/${SEGMENTS.legal}` },
  { path: `en/${SEGMENTS.privacy}`, redirectTo: `/${SEGMENTS.privacy}` },
  // old German addresses
  { path: 'projekte/:id', redirectTo: `/de/${OLD_SEGMENTS.projekte}/:id` },
  { path: 'impressum', redirectTo: `/de/${OLD_SEGMENTS.impressum}` },
  { path: 'datenschutz', redirectTo: `/de/${OLD_SEGMENTS.datenschutz}` },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
