import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { safeDestination } from '../../core/auth.guard';
import { AuthService } from '../../core/auth.service';
import { Icon } from '../../shared/icon';
import { authError } from './auth-form';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icon],
  template: `
    <section class="section form-page">
      <div class="container form-shell">
        <a class="text-link back-link" routerLink="/home"
          ><v-icon name="back" [size]="16" /> Home</a
        >
        <div class="panel form-panel">
          <p class="eyebrow">Patient account</p>
          <h1>Sign in</h1>
          <p>Access your appointments and saved doctors.</p>
          <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="field">
              <label for="sign-in-email">Email address</label>
              <input
                id="sign-in-email"
                type="email"
                autocomplete="username"
                formControlName="email"
                required
                aria-describedby="login-email-error"
              />
              <small id="login-email-error" class="error">
                @if (form.controls.email.touched && form.controls.email.invalid) {
                  Enter a valid email address.
                }
              </small>
            </div>
            <div class="field">
              <label for="sign-in-password">Password</label>
              <input
                id="sign-in-password"
                type="password"
                autocomplete="current-password"
                formControlName="password"
                required
                aria-describedby="login-password-error"
              />
              <small id="login-password-error" class="error">
                @if (form.controls.password.touched && form.controls.password.invalid) {
                  Enter your password.
                }
              </small>
            </div>
            @if (error()) {
              <p class="notice error" role="alert">{{ error() }}</p>
            }
            <button class="button" type="submit" [disabled]="form.invalid || busy()">
              {{ busy() ? 'Signing in…' : 'Sign in' }}
            </button>
          </form>
          <p class="form-switch">
            New to Vitalis?
            <a class="text-link" routerLink="/auth/register" [queryParams]="{ returnUrl }"
              >Create an account</a
            >
          </p>
        </div>
      </div>
    </section>
  `,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly returnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl');
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  readonly busy = signal(false);
  readonly error = signal('');

  async submit(): Promise<void> {
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.form.getRawValue());
      await this.router.navigateByUrl(safeDestination(this.returnUrl), { replaceUrl: true });
    } catch (error) {
      this.error.set(authError(error));
    } finally {
      this.busy.set(false);
    }
  }
}
