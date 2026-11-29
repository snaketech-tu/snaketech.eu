import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home';

/** Both languages render the same page; `reuse` keeps it alive when the language changes. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomePage, data: { reuse: 'home' } },
  { path: 'en', pathMatch: 'full', component: HomePage, data: { reuse: 'home' } },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
