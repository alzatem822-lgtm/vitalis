import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../../application/auth.service';

// Preserve the requested booking when sign-in is required.
export const authGuard: CanActivateFn = (_route, state) =>
  inject(AuthService).isAuthenticated() ||
  inject(Router).createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });

export function safeDestination(value: string | null): string {
  const path = value?.split(/[?#]/, 1)[0];
  return value && (path === '/appointments/new' || path === '/account') ? value : '/account';
}
