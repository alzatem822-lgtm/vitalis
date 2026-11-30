import { browserProviders } from '../infrastructure/browser.providers';
import { TestBed } from '@angular/core/testing';
import { CatalogService } from './catalog.service';
import { GeolocationService } from './geolocation.service';
import { distanceKm } from '../domain/location-rules';

describe('Nearest clinic location', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: browserProviders }));
  afterEach(() => vi.unstubAllGlobals());

  it('returns browser coordinates and selects the nearest catalog clinic', async () => {
    const position = { latitude: 4.6987, longitude: -74.0319 };
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (success: PositionCallback) =>
          success({ coords: position } as GeolocationPosition),
      },
    });
    const service = TestBed.runInInjectionContext(() => new GeolocationService());
    const coordinates = await service.getPosition();
    expect(coordinates).toEqual(position);
    expect(
      service.findNearestClinic(
        coordinates,
        TestBed.runInInjectionContext(() => new CatalogService()).getClinics(),
      ).id,
    ).toBe('usaquen');
    expect(distanceKm(position, position)).toBe(0);
  });

  it.each([
    [1, 'permission was denied'],
    [2, 'could not be determined'],
    [3, 'timed out'],
  ])('reports geolocation error %i with a manual fallback', async (code, message) => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (_success: PositionCallback, failure: PositionErrorCallback) =>
          failure({ code } as GeolocationPositionError),
      },
    });
    await expect(
      TestBed.runInInjectionContext(() => new GeolocationService()).getPosition(),
    ).rejects.toThrow(String(message));
  });

  it('offers a manual fallback when browser location is unsupported', async () => {
    vi.stubGlobal('navigator', {});
    await expect(
      TestBed.runInInjectionContext(() => new GeolocationService()).getPosition(),
    ).rejects.toThrow('Choose a clinic below');
  });
});
