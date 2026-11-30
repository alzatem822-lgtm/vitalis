import { CookieService } from './cookie.service';

describe('Clinic cookie preferences', () => {
  beforeEach(() => new CookieService().reset());
  afterEach(() => new CookieService().reset());

  it('saves and restores a preferred clinic only after consent', () => {
    const service = new CookieService();
    service.rememberClinic('chico');
    expect(service.get('vitalis-clinic')).toBeNull();
    service.chooseConsent(true);
    service.rememberClinic('usaquen');
    const restored = new CookieService();
    expect(restored.consent()).toBe('accepted');
    expect(restored.clinic()).toBe('usaquen');
  });

  it('removes the optional preference when consent is declined', () => {
    const service = new CookieService();
    service.chooseConsent(true);
    service.rememberClinic('chico');
    service.chooseConsent(false);
    expect(service.clinic()).toBeNull();
    expect(service.get('vitalis-clinic')).toBeNull();
    expect(new CookieService().consent()).toBe('declined');
  });

  it('resets both cookies and consent state', () => {
    const service = new CookieService();
    service.chooseConsent(true);
    service.rememberClinic('chico');
    service.reset();
    expect(service.get('vitalis-consent')).toBeNull();
    expect(service.get('vitalis-clinic')).toBeNull();
    expect(service.consent()).toBeNull();
    expect(new CookieService().clinic()).toBeNull();
  });
});
