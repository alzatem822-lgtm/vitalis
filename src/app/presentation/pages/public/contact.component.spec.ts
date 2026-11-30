import { browserProviders } from '../../../infrastructure/browser.providers';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogService } from '../../../application/catalog.service';
import { CookieService } from '../../../application/cookie.service';
import { GeolocationService } from '../../../application/geolocation.service';
import { Coordinates } from '../../../domain/models';
import { ContactComponent } from './contact.component';

describe('Clinic selection integration', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: [...browserProviders, provideRouter([])],
    });
    TestBed.runInInjectionContext(() => new CookieService()).reset();
  });
  afterEach(() => {
    TestBed.runInInjectionContext(() => new CookieService()).reset();
    vi.restoreAllMocks();
  });

  it('still permits manual selection after location permission is denied', async () => {
    const fixture = TestBed.createComponent(ContactComponent);
    const page = fixture.componentInstance;
    vi.spyOn(TestBed.inject(GeolocationService), 'getPosition').mockRejectedValue(
      new Error('Location permission was denied. Choose a clinic below.'),
    );
    await page.locate();
    expect(page.status()).toContain('permission was denied');
    expect(page.busy()).toBe(false);
    page.choose(TestBed.inject(CatalogService).getClinics()[0]);
    expect(page.selected()?.id).toBe('chico');
    fixture.detectChanges();
    const view = fixture.nativeElement as HTMLElement;
    expect(view.querySelector('a[href="/appointments/new?clinicId=chico"]')).not.toBeNull();
  });

  it('keeps the manual choice when an earlier location request completes later', async () => {
    const fixture = TestBed.createComponent(ContactComponent);
    const page = fixture.componentInstance;
    let finish!: (position: Coordinates) => void;
    vi.spyOn(TestBed.inject(GeolocationService), 'getPosition').mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const locating = page.locate();
    page.choose(TestBed.inject(CatalogService).getClinics()[0]);
    finish({ latitude: 4.6987, longitude: -74.0319 });
    await locating;
    expect(page.selected()?.id).toBe('chico');
    expect(page.status()).toBe('Chicó Clinic selected.');
  });
});
