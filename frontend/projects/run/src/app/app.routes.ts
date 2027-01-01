import { asksBeforeLeaving } from './session/leaving-run';
import type { Routes } from '@angular/router';
import { HomePage } from './home-page/home-page';
import { needsPlan } from './session/run-starter';

export const routes: Routes = [
  { path: '', title: 'Telo Run', pathMatch: 'full', component: HomePage },
  {
    path: 'run',
    title: 'Run · Telo Run',
    canDeactivate: [asksBeforeLeaving],
    canActivate: [needsPlan],
    loadComponent: () => import('./run-page/run-page').then((m) => m.RunPage),
  },
  {
    path: 'band',
    title: 'Band · Telo Run',
    loadComponent: () => import('./band-page/band-page').then((m) => m.BandPage),
  },
  {
    path: 'settings/data',
    title: 'Your data · Telo Run',
    loadComponent: () => import('./data-page/data-page').then((m) => m.DataPage),
  },
  {
    path: 'weight',
    title: 'Weight · Telo Run',
    loadComponent: () => import('./weight-page/weight-page').then((m) => m.WeightPage),
  },
  {
    path: 'privacy',
    title: 'Privacy · Telo Run',
    loadComponent: () => import('./privacy-page/privacy-page').then((m) => m.PrivacyPage),
  },
  {
    path: 'help',
    title: 'Help and safety · Telo Run',
    loadComponent: () => import('./help-page/help-page').then((m) => m.HelpPage),
  },
  {
    path: 'music',
    title: 'Music · Telo Run',
    loadComponent: () => import('./music-page/music-page').then((m) => m.MusicPage),
  },
  {
    path: 'runs',
    title: 'Your runs · Telo Run',
    loadComponent: () => import('./runs-page/runs-page').then((m) => m.RunsPage),
  },
  {
    path: 'runs/:id',
    title: 'Run results · Telo Run',
    loadComponent: () =>
      import('./run-details-page/run-details-page').then((m) => m.RunDetailsPage),
  },
  {
    path: 'progress',
    title: 'Progress · Telo Run',
    loadComponent: () => import('./progress-page/progress-page').then((m) => m.ProgressPage),
  },
  {
    path: 'settings',
    title: 'Settings · Telo Run',
    pathMatch: 'full',
    loadComponent: () => import('./settings-page/settings-page').then((m) => m.SettingsPage),
  },
  {
    path: 'race',
    title: 'Race setup · Telo Run',
    loadComponent: () => import('./race-setup-page/race-setup-page').then((m) => m.RaceSetupPage),
  },
  {
    path: 'credits',
    title: 'Credits · Telo Run',
    loadComponent: () => import('./credits-page/credits-page').then((m) => m.CreditsPage),
  },
  {
    path: '**',
    title: 'Not found · Telo Run',
    loadComponent: () => import('./not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];
