import { asksBeforeLeaving } from './session/leaving-run';
import type { Routes } from '@angular/router';
import { HomePage } from './home-page/home-page';
import { needsPlan } from './session/run-starter';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomePage },
  {
    path: 'run',
    canDeactivate: [asksBeforeLeaving],
    canActivate: [needsPlan],
    loadComponent: () => import('./run-page/run-page').then((m) => m.RunPage),
  },
  {
    path: 'band',
    loadComponent: () => import('./band-page/band-page').then((m) => m.BandPage),
  },
  {
    path: 'settings/data',
    loadComponent: () => import('./data-page/data-page').then((m) => m.DataPage),
  },
  {
    path: 'weight',
    loadComponent: () => import('./weight-page/weight-page').then((m) => m.WeightPage),
  },
  {
    path: 'privacy',
    loadComponent: () => import('./privacy-page/privacy-page').then((m) => m.PrivacyPage),
  },
  {
    path: 'help',
    loadComponent: () => import('./help-page/help-page').then((m) => m.HelpPage),
  },
  {
    path: 'music',
    loadComponent: () => import('./music-page/music-page').then((m) => m.MusicPage),
  },
  {
    path: 'runs',
    loadComponent: () => import('./runs-page/runs-page').then((m) => m.RunsPage),
  },
  {
    path: 'runs/:id',
    loadComponent: () =>
      import('./run-details-page/run-details-page').then((m) => m.RunDetailsPage),
  },
  {
    path: 'progress',
    loadComponent: () => import('./progress-page/progress-page').then((m) => m.ProgressPage),
  },
  {
    path: 'settings',
    pathMatch: 'full',
    loadComponent: () => import('./settings-page/settings-page').then((m) => m.SettingsPage),
  },
  {
    path: 'race',
    loadComponent: () => import('./race-setup-page/race-setup-page').then((m) => m.RaceSetupPage),
  },
  {
    path: 'credits',
    loadComponent: () => import('./credits-page/credits-page').then((m) => m.CreditsPage),
  },
  {
    path: '**',
    loadComponent: () => import('./not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];
