import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { FavoritesService } from '../../core/favorites.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'v-favorite-list',
  imports: [CdkDrag, CdkDragHandle, CdkDropList, ReactiveFormsModule, RouterLink, Icon],
  template: `
    <section class="panel account-panel" aria-labelledby="favorites-title">
      <h2 id="favorites-title">Favorite doctors</h2>
      <p>
        Save doctors you’d like to see again. Drag the handle or use the move buttons to change
        their order.
      </p>
      <form class="inline-form favorite-add" [formGroup]="form" (ngSubmit)="add()">
        <label class="sr-only" for="favorite-picker">Doctor to save</label>
        <select id="favorite-picker" formControlName="choice">
          <option value="">Choose a doctor</option>
          @for (doctor of available(); track doctor.id) {
            <option [value]="doctor.id">{{ doctor.fullName }}</option>
          }
        </select>
        <button class="button" type="submit" [disabled]="!choice.value">Add favorite</button>
      </form>
      @if (!ids().length) {
        <p class="empty">You haven’t saved any doctors yet.</p>
      }
      <ol class="favorite-list" cdkDropList (cdkDropListDropped)="drop($event)">
        @for (id of ids(); track id; let i = $index; let last = $last) {
          <li cdkDrag class="favorite-row">
            <span cdkDragHandle class="drag-handle" aria-hidden="true"><v-icon name="grip" /></span>
            <div class="favorite-details">
              <strong>{{ catalog.doctor(id)?.fullName }}</strong>
              <a class="text-link" routerLink="/appointments/new" [queryParams]="{ doctorId: id }"
                >Book appointment</a
              >
            </div>
            <div class="actions favorite-actions">
              <button
                class="icon-button"
                type="button"
                title="Move up"
                [attr.aria-label]="'Move up ' + catalog.doctor(id)?.fullName"
                [disabled]="i === 0"
                (click)="move(id, -1)"
              >
                <v-icon name="up" [size]="17" />
              </button>
              <button
                class="icon-button"
                type="button"
                title="Move down"
                [attr.aria-label]="'Move down ' + catalog.doctor(id)?.fullName"
                [disabled]="last"
                (click)="move(id, 1)"
              >
                <v-icon name="down" [size]="17" />
              </button>
              <button
                class="icon-button"
                type="button"
                title="Remove favorite"
                [attr.aria-label]="'Remove ' + catalog.doctor(id)?.fullName"
                (click)="remove(id)"
              >
                <v-icon name="close" [size]="17" />
              </button>
            </div>
          </li>
        }
      </ol>
      <p role="status" [class.sr-only]="!message()" class="favorite-status">{{ message() }}</p>
    </section>
  `,
})
export class FavoriteList {
  readonly catalog = inject(CatalogService);
  private readonly favorites = inject(FavoritesService);
  readonly ids = computed(() => this.favorites.ids());
  readonly available = computed(() =>
    this.catalog.getDoctors().filter((doctor) => !this.ids().includes(doctor.id)),
  );
  readonly choice = new FormControl('', { nonNullable: true });
  readonly form = new FormGroup({ choice: this.choice });
  readonly message = signal('');

  async add(): Promise<void> {
    const id = this.choice.value;
    if (!id) return;
    await this.save(this.favorites.add(id), 'Doctor added to favorites.');
    this.choice.reset();
  }

  async remove(id: string): Promise<void> {
    await this.save(this.favorites.remove(id), 'Doctor removed from favorites.');
  }

  async move(id: string, offset: number): Promise<void> {
    if (offset === 0) return;
    await this.save(
      this.favorites.move(id, offset),
      `${this.catalog.doctor(id)?.fullName} moved ${offset < 0 ? 'up' : 'down'}.`,
    );
  }

  drop(event: CdkDragDrop<unknown>): void {
    const id = this.ids()[event.previousIndex];
    if (id) void this.move(id, event.currentIndex - event.previousIndex);
  }

  private async save(change: Promise<void>, success: string): Promise<void> {
    try {
      await change;
      this.message.set(success);
    } catch {
      this.message.set('Favorites could not be saved on this device.');
    }
  }
}
