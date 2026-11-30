import { inject, Injectable, signal } from '@angular/core';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import { FavoriteDoctor } from './models';
import { AuthService } from './auth.service';
import { CatalogService } from './catalog.service';
import { fields, locked, readList } from './storage';

const KEY = 'vitalis.favorites.v1';
function isFavorite(value: unknown): value is FavoriteDoctor {
  return (
    fields(value, ['userId', 'doctorId']) &&
    typeof (value as Record<string, unknown>)['order'] === 'number'
  );
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly auth = inject(AuthService);
  private readonly catalog = inject(CatalogService);
  private readonly records = signal(readList(KEY, isFavorite));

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
      if (from >= 0 && to >= 0 && to < ids.length) moveItemInArray(ids, from, to);
      return ids;
    });
  }

  private forUser(records: FavoriteDoctor[], userId?: string): string[] {
    return [
      ...new Set(
        records
          .filter((item) => item.userId === userId)
          .sort((a, b) => a.order - b.order)
          .map((item) => item.doctorId)
          .filter((id) => this.catalog.doctor(id)),
      ),
    ];
  }

  private async update(change: (ids: string[]) => string[]): Promise<void> {
    return locked(KEY, () => {
      const userId = this.auth.currentUser()?.id;
      if (!userId) throw new Error('Sign in to update your favorite doctors.');
      const records = readList(KEY, isFavorite);
      const next = [
        ...records.filter((item) => item.userId !== userId),
        ...change(this.forUser(records, userId)).map((doctorId, order) => ({
          userId,
          doctorId,
          order,
        })),
      ];
      localStorage.setItem(KEY, JSON.stringify(next));
      this.records.set(next);
    });
  }
}
