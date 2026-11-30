import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../application/catalog.service';
import { FavoritesService } from '../../../application/favorites.service';
import { IconComponent } from '../../components/icon.component';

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
  readonly busy = signal(false);

  async add(): Promise<void> {
    const id = this.choice.value;
    if (!id) return;
    const saved = await this.save(() => this.favorites.add(id), 'Doctor added to favorites.');
    if (saved) this.choice.reset();
  }

  async remove(id: string): Promise<void> {
    await this.save(() => this.favorites.remove(id), 'Doctor removed from favorites.');
  }

  async move(id: string, offset: number): Promise<void> {
    if (offset === 0) return;
    await this.save(
      () => this.favorites.move(id, offset),
      `${this.catalog.doctor(id)?.fullName} moved ${offset < 0 ? 'up' : 'down'}.`,
    );
  }

  // Dragging and the move buttons share the same reorder operation.
  drop(event: CdkDragDrop<unknown>): void {
    const id = this.ids()[event.previousIndex];
    if (id) void this.move(id, event.currentIndex - event.previousIndex);
  }

  private async save(change: () => Promise<void>, success: string): Promise<boolean> {
    if (this.busy()) return false;
    this.busy.set(true);
    try {
      await change();
      this.message.set(success);
      return true;
    } catch {
      this.message.set('Favorites could not be saved on this device.');
      return false;
    } finally {
      this.busy.set(false);
    }
  }
}
