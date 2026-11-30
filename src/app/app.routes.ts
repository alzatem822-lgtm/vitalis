import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    title: 'Vitalis | Care close to home',
    loadComponent: () => import('./features/public/home').then((m) => m.Home),
  },
  {
    path: 'specialties',
    title: 'Specialties | Vitalis',
    loadComponent: () => import('./features/public/specialties').then((m) => m.Specialties),
  },
  {
    path: 'about',
    title: 'About us | Vitalis',
    loadComponent: () => import('./features/public/about').then((m) => m.About),
  },
  {
    path: 'doctors',
    title: 'Doctors | Vitalis',
    loadComponent: () => import('./features/public/doctors').then((m) => m.Doctors),
  },
  {
    path: 'contact',
    title: 'Contact | Vitalis',
    loadComponent: () => import('./features/public/contact').then((m) => m.Contact),
  },
  {
    path: 'auth/login',
    title: 'Sign in | Vitalis',
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: 'auth/register',
    title: 'Create account | Vitalis',
    loadComponent: () => import('./features/auth/register').then((m) => m.Register),
  },
  {
    path: 'appointments/new',
    title: 'Book an appointment | Vitalis',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/appointments/new-appointment').then((m) => m.NewAppointment),
  },
  {
    path: 'account',
    title: 'My account | Vitalis',
    canActivate: [authGuard],
    loadComponent: () => import('./features/account/account').then((m) => m.Account),
  },
  {
    path: '**',
    title: 'Page not found | Vitalis',
    loadComponent: () => import('./features/public/not-found').then((m) => m.NotFound),
  },
];
