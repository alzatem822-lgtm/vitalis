import { AbstractControl, ValidationErrors } from '@angular/forms';

export function matchingPasswords(group: AbstractControl): ValidationErrors | null {
  const confirmation: unknown = group.get('confirmation')?.value;
  return confirmation && group.get('password')?.value !== confirmation
    ? { passwordMismatch: true }
    : null;
}

export function validName(control: AbstractControl): ValidationErrors | null {
  const value: unknown = control.value;
  return typeof value === 'string' && value.trim().length >= 2 ? null : { shortName: true };
}

export function authError(error: unknown): string {
  return error instanceof Error && error.name === 'Error'
    ? error.message
    : 'This device could not save your session. Please try again.';
}
