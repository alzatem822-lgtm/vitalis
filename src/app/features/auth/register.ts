import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { safeDestination } from '../../core/auth.guard';
import { AuthService } from '../../core/auth.service';
import { Icon } from '../../shared/icon';
import { authError, matchingPasswords, validName } from './auth-form';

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
          <h1>Create an account</h1>
          <p>
            Book appointments and keep your favorite doctors in one place. Use fictional details for
            this demo.
          </p>
          <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="field">
              <label for="full-name">Full name</label>
              <input
                id="full-name"
                type="text"
                autocomplete="name"
                formControlName="fullName"
                required
                [attr.aria-invalid]="invalid('fullName')"
                aria-describedby="name-error"
              />
              <small id="name-error" class="error">
                @if (invalid('fullName')) {
                  Enter at least two characters.
                }
              </small>
            </div>
            <div class="field">
              <label for="register-email">Email address</label>
              <input
                id="register-email"
                type="email"
                autocomplete="username"
                formControlName="email"
                required
                [attr.aria-invalid]="invalid('email')"
                aria-describedby="email-error"
              />
              <small id="email-error" class="error">
                @if (invalid('email')) {
                  Enter a valid email address.
                }
              </small>
            </div>
            <div class="field">
              <label for="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                autocomplete="new-password"
                formControlName="password"
                required
                minlength="8"
                [attr.aria-invalid]="invalid('password')"
                aria-describedby="password-help"
              />
              <small id="password-help" [class.error]="invalid('password')"
                >Use at least eight characters.</small
              >
            </div>
            <div class="field">
              <label for="confirmation">Confirm password</label>
              <input
                id="confirmation"
                type="password"
                autocomplete="new-password"
                formControlName="confirmation"
                required
                [attr.aria-invalid]="
                  form.controls.confirmation.touched &&
                  (form.controls.confirmation.invalid || form.hasError('passwordMismatch'))
                "
                aria-describedby="confirmation-error"
              />
              <small id="confirmation-error" class="error">
                @if (invalid('confirmation')) {
                  Confirm your password.
                } @else if (
                  form.controls.confirmation.touched && form.hasError('passwordMismatch')
                ) {
                  Passwords do not match.
                }
              </small>
            </div>
            @if (error()) {
              <p class="notice error" role="alert">{{ error() }}</p>
            }
            <button class="button" type="submit" [disabled]="form.invalid || busy()">
              {{ busy() ? 'Creating account…' : 'Create account' }}
            </button>
          </form>
          <p class="form-switch">
            Already registered?
            <a class="text-link" routerLink="/auth/login" [queryParams]="{ returnUrl }">Sign in</a>
          </p>
        </div>
      </div>
    </section>
  `,
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly returnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl');
  readonly form = inject(FormBuilder).nonNullable.group(
    {
      fullName: ['', [Validators.required, validName]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmation: ['', Validators.required],
    },
    { validators: matchingPasswords },
  );
  readonly busy = signal(false);
  readonly error = signal('');

  invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.register(this.form.getRawValue());
      await this.router.navigateByUrl(safeDestination(this.returnUrl), { replaceUrl: true });
    } catch (error) {
      this.error.set(authError(error));
    } finally {
      this.busy.set(false);
    }
  }
}
