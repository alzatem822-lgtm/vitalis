import { inject, Injectable, signal } from '@angular/core';
import { FavoriteDoctor } from '../domain/models';
import { AuthService } from './auth.service';
import { CatalogService } from './catalog.service';
import { hasStringFields } from '../domain/record-validation';
import { StoragePort } from './ports';

const FAVORITES_STORAGE_KEY = 'vitalis.favorites.v1';
function isFavorite(value: unknown): value is FavoriteDoctor {
  return (
    hasStringFields(value, ['userId', 'doctorId']) &&
    typeof (value as Record<string, unknown>)['order'] === 'number'
  );
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly storage = inject(StoragePort);
  private readonly auth = inject(AuthService);
  private readonly catalog = inject(CatalogService);
  private readonly records = signal(this.storage.readList(FAVORITES_STORAGE_KEY, isFavorite));

  ids(): string[] {
    return this.forUser(this.records(), this.auth.currentUser()?.id);
  }
  async add(doctorId: string): Promise<void> {
    if (!this.catalog.doctor(doctorId)) throw new Error('Choose a doctor from the catalog.');
    await this.update((ids) => (ids.includes(doctorId) ? ids : [...ids, doctorId]));
  }
  remove(doctorId: string): Promise<void> {
    return this.update((ids) => ids.filter((id) => id !== doctorId));
  }

  move(doctorId: string, offset: number): Promise<void> {
    return this.update((ids) => {
      const from = ids.indexOf(doctorId);
      const to = from + offset;
      if (from >= 0 && to >= 0 && to < ids.length) {
        const [doctor] = ids.splice(from, 1);
        ids.splice(to, 0, doctor);
      }
      return ids;
    });
  }

  private forUser(records: FavoriteDoctor[], userId?: string): string[] {
    const sorted = records
      .filter((item) => item.userId === userId)
      .sort((a, b) => a.order - b.order);
    const existingIds = sorted.map((item) => item.doctorId).filter((id) => this.catalog.doctor(id));
    return [...new Set(existingIds)];
  }

  // Preserve other patients while replacing the current patient order.
  private async update(change: (ids: string[]) => string[]): Promise<void> {
    return this.storage.runExclusive(FAVORITES_STORAGE_KEY, () => {
      const userId = this.auth.currentUser()?.id;
      if (!userId) throw new Error('Sign in to update your favorite doctors.');
      const records = this.storage.readList(FAVORITES_STORAGE_KEY, isFavorite);
      const next = [
        ...records.filter((item) => item.userId !== userId),
        ...change(this.forUser(records, userId)).map((doctorId, order) => ({
          userId,
          doctorId,
          order,
        })),
      ];
      this.storage.writeList(FAVORITES_STORAGE_KEY, next);
      this.records.set(next);
    });
  }
}
