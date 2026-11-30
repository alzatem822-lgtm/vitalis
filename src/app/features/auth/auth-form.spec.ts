import { FormControl, FormGroup } from '@angular/forms';
import { safeDestination } from '../../core/auth.guard';
import { matchingPasswords, validName } from './auth-form';

describe('Registration rules', () => {
  it('reports a mismatch and clears it when passwords match', () => {
    const form = new FormGroup(
      {
        password: new FormControl('demo-password'),
        confirmation: new FormControl('different'),
      },
      matchingPasswords,
    );
    expect(form.hasError('passwordMismatch')).toBe(true);
    form.controls.confirmation.setValue('demo-password');
    expect(form.valid).toBe(true);
  });

  it('rejects whitespace-only names and limits post-login destinations', () => {
    expect(validName(new FormControl('  '))).toEqual({ shortName: true });
    expect(safeDestination('//example.com')).toBe('/account');
    expect(safeDestination('/appointments/new?doctorId=elina')).toBe(
      '/appointments/new?doctorId=elina',
    );
  });
});
