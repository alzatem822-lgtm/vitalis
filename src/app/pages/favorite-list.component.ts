import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../services/catalog.service';
import { FavoritesService } from '../services/favorites.service';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'v-favorite-list',
  imports: [CdkDrag, CdkDragHandle, CdkDropList, ReactiveFormsModule, RouterLink, IconComponent],
  templateUrl: './favorite-list.component.html',
})
export class FavoriteListComponent {
  readonly catalog = inject(CatalogService);
  private readonly favorites = inject(FavoritesService);
  readonly ids = computed(() => this.favorites.ids());
  readonly available = computed(() =>
    this.catalog.getDoctors().filter((doctor) => !this.ids().includes(doctor.id)),
  );
  readonly choice = new FormControl('', { nonNullable: true });
  readonly form = new FormGroup({ choice: this.choice });
  readonly message = signal('');

  add(): void {
    const id = this.choice.value;
    if (!id) return;
    const saved = this.save(() => this.favorites.add(id), 'Doctor added to favorites.');
    if (saved) this.choice.reset();
  }

  remove(id: string): void {
    this.save(() => this.favorites.remove(id), 'Doctor removed from favorites.');
  }

  move(id: string, offset: number): void {
    if (offset === 0) return;
    this.save(
      () => this.favorites.move(id, offset),
      `${this.catalog.doctor(id)?.fullName} moved ${offset < 0 ? 'up' : 'down'}.`,
    );
  }

  // Dragging and the move buttons share the same reorder operation.
  drop(event: CdkDragDrop<unknown>): void {
    const id = this.ids()[event.previousIndex];
    if (id) this.move(id, event.currentIndex - event.previousIndex);
  }

  private save(change: () => void, success: string): boolean {
    try {
      change();
      this.message.set(success);
      return true;
    } catch {
      this.message.set('Favorites could not be saved on this device.');
      return false;
    }
  }
}
