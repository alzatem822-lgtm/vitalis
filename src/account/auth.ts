import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DemoStore } from '../shared/store';

class AuthPage {
  protected readonly forms = inject(FormBuilder).nonNullable;
  protected readonly store = inject(DemoStore);
  private readonly router = inject(Router);
  readonly returnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl');
  readonly busy = signal(false);
  readonly error = signal('');

  protected async submit(action: () => Promise<void>) {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
      // The guard only protects these two paths, so only those destinations can be restored.
      const path = this.returnUrl?.split('?')[0];
      const destination = path === '/account' || path === '/appointments/new' ? this.returnUrl! : '/account';
      await this.router.navigateByUrl(destination);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Please try again.');
    } finally {
      this.busy.set(false);
    }
  }
}

@Component({ imports: [ReactiveFormsModule, RouterLink], templateUrl: './login.html' })
export class LoginPage extends AuthPage {
  readonly form = this.forms.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  login() {
    if (this.form.invalid || this.busy()) return;
    const { email, password } = this.form.getRawValue();
    void this.submit(() => this.store.login(email, password));
  }
}

function passwordsMatch(form: AbstractControl) {
  return form.get('password')?.value === form.get('confirm')?.value ? null : { mismatch: true };
}

@Component({ imports: [ReactiveFormsModule, RouterLink], templateUrl: './register.html' })
export class RegisterPage extends AuthPage {
  readonly form = this.forms.group({
    fullName: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirm: ['', Validators.required],
  }, { validators: passwordsMatch });

  register() {
    if (this.form.invalid || this.busy()) return;
    const { fullName, email, password } = this.form.getRawValue();
    void this.submit(() => this.store.register(fullName, email, password));
  }
}
