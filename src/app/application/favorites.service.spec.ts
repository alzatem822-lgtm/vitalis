import { browserProviders } from '../infrastructure/browser.providers';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { FavoritesService } from './favorites.service';
import { User } from '../domain/models';

const KEY = 'vitalis.favorites.v1';
const first: User = { id: 'first', fullName: 'First Patient', email: 'first@example.test' };
const second: User = { id: 'second', fullName: 'Second Patient', email: 'second@example.test' };

describe('Favorite doctor persistence', () => {
  const currentUser = signal<User | null>(first);
  beforeEach(() => {
    localStorage.clear();
    currentUser.set(first);
    TestBed.configureTestingModule({
      providers: [...browserProviders, { provide: AuthService, useValue: { currentUser } }],
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it('keeps unique doctors and restores their saved order after a reload', async () => {
    const service = TestBed.inject(FavoritesService);
    await service.add('elina');
    await service.add('adam');
    await service.add('elina');
    await service.move('adam', -1);
    expect(service.ids()).toEqual(['adam', 'elina']);
    const restored = TestBed.runInInjectionContext(() => new FavoritesService());
    expect(restored.ids()).toEqual(['adam', 'elina']);
    await restored.remove('adam');
    expect(restored.ids()).toEqual(['elina']);
  });

  it('keeps each account order independent through updates and sign-out', async () => {
    const service = TestBed.inject(FavoritesService);
    await service.add('elina');
    await service.add('adam');
    currentUser.set(second);
    expect(service.ids()).toEqual([]);
    await service.add('mia');
    expect(service.ids()).toEqual(['mia']);
    currentUser.set(null);
    expect(service.ids()).toEqual([]);
    await expect(service.add('adam')).rejects.toThrow('Sign in');
    currentUser.set(first);
    expect(service.ids()).toEqual(['elina', 'adam']);
    await service.remove('elina');
    currentUser.set(second);
    expect(service.ids()).toEqual(['mia']);
  });

  it('rejects unknown doctors and leaves out-of-range moves unchanged', async () => {
    const service = TestBed.inject(FavoritesService);
    await expect(service.add('unknown')).rejects.toThrow('catalog');
    await service.add('elina');
    await service.add('adam');
    await service.move('elina', -1);
    await service.move('adam', 1);
    await service.move('unknown', 1);
    expect(service.ids()).toEqual(['elina', 'adam']);
  });

  it('ignores damaged records, missing doctors and repeated stored IDs', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify([
        { userId: first.id, doctorId: 'elina', order: 0 },
        { userId: first.id, doctorId: 'elina', order: 1 },
        { userId: first.id, doctorId: 'unknown', order: 2 },
        { userId: first.id, doctorId: 'adam', order: 'invalid' },
      ]),
    );
    expect(TestBed.inject(FavoritesService).ids()).toEqual(['elina']);
  });

  it('does not display an unsaved change when storage is full', async () => {
    const service = TestBed.inject(FavoritesService);
    await service.add('elina');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError');
    });
    await expect(service.add('adam')).rejects.toThrow();
    expect(service.ids()).toEqual(['elina']);
  });
});
