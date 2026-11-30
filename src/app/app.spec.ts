import { browserProviders } from './infrastructure/browser.providers';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './application/auth.service';

describe('Vitalis routing', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [...browserProviders, provideRouter(routes)],
    });
  });

  it('renders the home page and all four public navigation links', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    await router.navigateByUrl('/');
    await fixture.whenStable();
    const view = fixture.nativeElement as HTMLElement;
    expect(view.querySelector('h1')?.textContent).toContain('Expert care.');
    expect(view.querySelectorAll('.navigation-links a')).toHaveLength(4);
  });

  it('preserves the requested doctor when redirecting a signed-out visitor', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    await router.navigateByUrl('/appointments/new?doctorId=elina');
    expect(router.url).toContain('/auth/login?');
    expect(router.parseUrl(router.url).queryParamMap.get('returnUrl')).toBe(
      '/appointments/new?doctorId=elina',
    );
  });

  it('allows an authenticated account and blocks it again after sign-out', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const auth = TestBed.inject(AuthService);
    await auth.register({
      fullName: 'Demo Patient',
      email: 'patient@example.test',
      password: 'demo-password',
    });
    fixture.detectChanges();

    await router.navigateByUrl('/account');
    expect(router.url).toBe('/account');

    auth.logout();
    await router.navigateByUrl('/home');
    await router.navigateByUrl('/account');
    expect(
      router.parseUrl(router.url).root.children['primary'].segments.map((part) => part.path),
    ).toEqual(['auth', 'login']);
    expect(router.parseUrl(router.url).queryParamMap.get('returnUrl')).toBe('/account');
  });
});
