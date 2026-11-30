import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Register } from './register';

describe('Registration form', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({
                returnUrl: '/appointments/new?doctorId=elina',
              }),
            },
          },
        },
      ],
    });
  });

  it('shows field errors and blocks submission until passwords match', async () => {
    const fixture = TestBed.createComponent(Register);
    const page = fixture.componentInstance;
    const register = vi.spyOn(TestBed.inject(AuthService), 'register');
    page.form.setValue({
      fullName: ' ',
      email: 'invalid-email',
      password: 'short',
      confirmation: '',
    });
    page.form.markAllAsTouched();
    fixture.detectChanges();
    const view = fixture.nativeElement as HTMLElement;

    expect(view.querySelector('button[type=submit]')?.hasAttribute('disabled')).toBe(true);
    expect(view.textContent).toContain('Enter at least two characters.');
    expect(view.textContent).toContain('Enter a valid email address.');
    expect(view.textContent).toContain('Use at least eight characters.');
    expect(view.textContent).toContain('Confirm your password.');
    await page.submit();
    expect(register).not.toHaveBeenCalled();

    page.form.setValue({
      fullName: 'Demo Patient',
      email: 'patient@example.test',
      password: 'demo-password',
      confirmation: 'different-password',
    });
    fixture.detectChanges();
    expect(view.textContent).toContain('Passwords do not match.');
    expect(view.querySelector('button[type=submit]')?.hasAttribute('disabled')).toBe(true);

    page.form.controls.confirmation.setValue('demo-password');
    fixture.detectChanges();
    expect(view.querySelector('button[type=submit]')?.hasAttribute('disabled')).toBe(false);
  });

  it('creates a session and resumes the requested booking after successful registration', async () => {
    const fixture = TestBed.createComponent(Register);
    const page = fixture.componentInstance;
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    page.form.setValue({
      fullName: 'Demo Patient',
      email: 'patient@example.test',
      password: 'demo-password',
      confirmation: 'demo-password',
    });

    await page.submit();

    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/appointments/new?doctorId=elina', {
      replaceUrl: true,
    });
    expect(page.busy()).toBe(false);
    expect(page.error()).toBe('');
  });
});
