import { inject, Injectable, signal } from '@angular/core';
import { FavoriteDoctor } from '../models';
import { AuthService } from './auth.service';
import { CatalogService } from './catalog.service';
import { readList, writeList } from './storage';

const FAVORITES_KEY = 'vitalis.favorites.v1';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly auth = inject(AuthService);
  private readonly catalog = inject(CatalogService);
  private readonly records = signal(readList<FavoriteDoctor>(FAVORITES_KEY));

  ids(): string[] {
    return this.records()
      .filter(
        (item) => item.userId === this.auth.currentUser()?.id && this.catalog.doctor(item.doctorId),
      )
      .sort((a, b) => a.order - b.order)
      .map((item) => item.doctorId);
  }

  add(doctorId: string): void {
    if (!this.catalog.doctor(doctorId)) throw new Error('Choose a doctor from the catalog.');
    const ids = this.ids();
    if (!ids.includes(doctorId)) this.save([...ids, doctorId]);
  }

  remove(doctorId: string): void {
    this.save(this.ids().filter((id) => id !== doctorId));
  }

  move(doctorId: string, offset: number): void {
    const ids = this.ids();
    const from = ids.indexOf(doctorId);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= ids.length) return;
    ids.splice(from, 1);
    ids.splice(to, 0, doctorId);
    this.save(ids);
  }

  // Replace only this patient's order and keep the other accounts intact.
  private save(ids: string[]): void {
    const userId = this.auth.currentUser()?.id;
    if (!userId) throw new Error('Sign in to update your favorite doctors.');
    const otherPatients = readList<FavoriteDoctor>(FAVORITES_KEY).filter(
      (item) => item.userId !== userId,
    );
    const favorites = ids.map((doctorId, order) => ({ userId, doctorId, order }));
    const records = [...otherPatients, ...favorites];
    writeList(FAVORITES_KEY, records);
    this.records.set(records);
  }
}
