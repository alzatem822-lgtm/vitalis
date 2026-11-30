import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { safeDestination } from './auth.guard';
import { AuthService } from '../../../application/auth.service';
import { IconComponent } from '../../components/icon.component';
import { authError, matchingPasswords, validName } from './auth-form';

@Component({
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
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
