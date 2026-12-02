import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    title: 'Vitalis | Care close to home',
    loadComponent: () => import('./pages/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'specialties',
    title: 'Specialties | Vitalis',
    loadComponent: () =>
      import('./pages/specialties.component').then((m) => m.SpecialtiesComponent),
  },
  {
    path: 'about',
    title: 'About us | Vitalis',
    loadComponent: () => import('./pages/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'doctors',
    title: 'Doctors | Vitalis',
    loadComponent: () => import('./pages/doctors.component').then((m) => m.DoctorsComponent),
  },
  {
    path: 'contact',
    title: 'Contact | Vitalis',
    loadComponent: () => import('./pages/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'auth/login',
    title: 'Sign in | Vitalis',
    loadComponent: () => import('./pages/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'auth/register',
    title: 'Create account | Vitalis',
    loadComponent: () => import('./pages/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'appointments/new',
    title: 'Book an appointment | Vitalis',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/new-appointment.component').then((m) => m.NewAppointmentComponent),
  },
  {
    path: 'account',
    title: 'My account | Vitalis',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/account.component').then((m) => m.AccountComponent),
  },
  {
    path: '**',
    title: 'Page not found | Vitalis',
    loadComponent: () => import('./pages/not-found.component').then((m) => m.NotFoundComponent),
  },
];
