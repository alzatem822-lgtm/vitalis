import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { DemoStore } from './shared/store';
import { HomePage, SpecialtiesPage, AboutPage, DoctorsPage, NotFoundPage } from './pages/public-pages';
import { LoginPage, RegisterPage } from './account/auth';

const requireAccount: CanActivateFn = (_, state) => {
  if (inject(DemoStore).user()) return true;
  return inject(Router).createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
};

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: HomePage, title: 'Vitalis | Home' },
  { path: 'specialties', component: SpecialtiesPage, title: 'Vitalis | Specialties' },
  { path: 'about', component: AboutPage, title: 'Vitalis | About us' },
  { path: 'doctors', component: DoctorsPage, title: 'Vitalis | Doctors' },
  { path: 'contact', title: 'Vitalis | Contact', loadComponent: () => import('./clinics/nearby').then(page => page.ContactPage) },
  { path: 'auth/login', component: LoginPage, title: 'Vitalis | Sign in' },
  { path: 'auth/register', component: RegisterPage, title: 'Vitalis | Create account' },
  { path: 'appointments/new', canActivate: [requireAccount], title: 'Vitalis | Book an appointment',
    loadComponent: () => import('./account/account').then(page => page.BookingPage) },
  { path: 'account', canActivate: [requireAccount], title: 'Vitalis | My account',
    loadComponent: () => import('./account/account').then(page => page.AccountPage) },
  { path: '**', component: NotFoundPage, title: 'Vitalis | Page not found' },
];
