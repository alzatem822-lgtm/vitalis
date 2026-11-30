import { browserProviders } from '../../../infrastructure/browser.providers';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../application/auth.service';
import { FavoritesService } from '../../../application/favorites.service';
import { FavoriteListComponent } from './favorite-list.component';

describe('Favorite doctor controls', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [FavoriteListComponent],
      providers: [
        ...browserProviders,
        provideRouter([]),
        { provide: AuthService, useValue: { currentUser: () => ({ id: 'patient' }) } },
      ],
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it('offers move buttons and a booking link for each saved doctor', async () => {
    const fixture = TestBed.createComponent(FavoriteListComponent);
    const page = fixture.componentInstance;
    page.choice.setValue('elina');
    await page.add();
    page.choice.setValue('adam');
    await page.add();
    await page.move('adam', -1);
    fixture.detectChanges();
    const view = fixture.nativeElement as HTMLElement;
    expect(page.ids()).toEqual(['adam', 'elina']);
    expect(view.querySelector('li a')?.getAttribute('href')).toBe(
      '/appointments/new?doctorId=adam',
    );
    expect(view.querySelector('button[title="Move up"]')?.hasAttribute('disabled')).toBe(true);
    expect(page.message()).toContain('moved up');
  });

  it('retains the selected doctor and reports failure when a write fails', async () => {
    const fixture = TestBed.createComponent(FavoriteListComponent);
    const page = fixture.componentInstance;
    page.choice.setValue('elina');
    vi.spyOn(TestBed.inject(FavoritesService), 'add').mockRejectedValue(
      new Error('Storage failed'),
    );
    await page.add();
    expect(page.choice.value).toBe('elina');
    expect(page.ids()).toEqual([]);
    expect(page.message()).toContain('could not be saved');
    expect(page.busy()).toBe(false);
  });

  it('ignores repeated actions while a save is pending', async () => {
    const fixture = TestBed.createComponent(FavoriteListComponent);
    const page = fixture.componentInstance;
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const add = vi.spyOn(TestBed.inject(FavoritesService), 'add').mockReturnValue(pending);
    page.choice.setValue('elina');
    const firstSave = page.add();
    await page.add();
    expect(add).toHaveBeenCalledTimes(1);
    expect(page.busy()).toBe(true);
    finish();
    await firstSave;
    expect(page.busy()).toBe(false);
  });
});
