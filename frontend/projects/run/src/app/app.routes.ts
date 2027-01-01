import type { Routes } from '@angular/router';
import { HomePage } from './home-page/home-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomePage },
  {
    path: '**',
    loadComponent: () => import('./not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];
