import { Routes } from '@angular/router';
import { authGuard } from './presentation/pages/auth/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    title: 'Vitalis | Care close to home',
    loadComponent: () =>
      import('./presentation/pages/public/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'specialties',
    title: 'Specialties | Vitalis',
    loadComponent: () =>
      import('./presentation/pages/public/specialties.component').then(
        (m) => m.SpecialtiesComponent,
      ),
  },
  {
    path: 'about',
    title: 'About us | Vitalis',
    loadComponent: () =>
      import('./presentation/pages/public/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'doctors',
    title: 'Doctors | Vitalis',
    loadComponent: () =>
      import('./presentation/pages/public/doctors.component').then((m) => m.DoctorsComponent),
  },
  {
    path: 'contact',
    title: 'Contact | Vitalis',
    loadComponent: () =>
      import('./presentation/pages/public/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'auth/login',
    title: 'Sign in | Vitalis',
    loadComponent: () =>
      import('./presentation/pages/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'auth/register',
    title: 'Create account | Vitalis',
    loadComponent: () =>
      import('./presentation/pages/auth/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'appointments/new',
    title: 'Book an appointment | Vitalis',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./presentation/pages/appointments/new-appointment.component').then(
        (m) => m.NewAppointmentComponent,
      ),
  },
  {
    path: 'account',
    title: 'My account | Vitalis',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./presentation/pages/account/account.component').then((m) => m.AccountComponent),
  },
  {
    path: '**',
    title: 'Page not found | Vitalis',
    loadComponent: () =>
      import('./presentation/pages/public/not-found.component').then((m) => m.NotFoundComponent),
  },
];
