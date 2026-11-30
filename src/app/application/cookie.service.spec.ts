import { browserProviders } from '../infrastructure/browser.providers';
import { TestBed } from '@angular/core/testing';
import { CookieService } from './cookie.service';

describe('Clinic cookie preferences', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: browserProviders });
    TestBed.runInInjectionContext(() => new CookieService()).reset();
  });
  afterEach(() => TestBed.runInInjectionContext(() => new CookieService()).reset());

  it('saves and restores a preferred clinic only after consent', () => {
    const service = TestBed.runInInjectionContext(() => new CookieService());
    service.rememberClinic('chico');
    expect(service.get('vitalis-clinic')).toBeNull();
    service.chooseConsent(true);
    service.rememberClinic('usaquen');
    const restored = TestBed.runInInjectionContext(() => new CookieService());
    expect(restored.consent()).toBe('accepted');
    expect(restored.clinic()).toBe('usaquen');
  });

  it('removes the optional preference when consent is declined', () => {
    const service = TestBed.runInInjectionContext(() => new CookieService());
    service.chooseConsent(true);
    service.rememberClinic('chico');
    service.chooseConsent(false);
    expect(service.clinic()).toBeNull();
    expect(service.get('vitalis-clinic')).toBeNull();
    expect(TestBed.runInInjectionContext(() => new CookieService()).consent()).toBe('declined');
  });

  it('resets both cookies and consent state', () => {
    const service = TestBed.runInInjectionContext(() => new CookieService());
    service.chooseConsent(true);
    service.rememberClinic('chico');
    service.reset();
    expect(service.get('vitalis-consent')).toBeNull();
    expect(service.get('vitalis-clinic')).toBeNull();
    expect(service.consent()).toBeNull();
    expect(TestBed.runInInjectionContext(() => new CookieService()).clinic()).toBeNull();
  });
});
