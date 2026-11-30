import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppointmentsService, isFutureSlot } from '../../core/appointments.service';
import { AuthService } from '../../core/auth.service';
import { CatalogService } from '../../core/catalog.service';
import { Icon } from '../../shared/icon';
import { FavoriteList } from './favorite-list';

@Component({
  imports: [DatePipe, RouterLink, Icon, FavoriteList],
  templateUrl: './account.html',
})
export class Account {
  readonly auth = inject(AuthService);
  readonly catalog = inject(CatalogService);
  private readonly service = inject(AppointmentsService);
  readonly appointments = computed(() =>
    this.service.forCurrentUser().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
  );
  readonly future = isFutureSlot;
  readonly pending = signal<string | null>(null);
  readonly busy = signal(false);
  readonly message = signal('');

  async cancel(id: string): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await this.service.cancel(id);
      this.pending.set(null);
      this.message.set('Appointment cancelled.');
    } catch {
      this.message.set('The appointment could not be cancelled. Please try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
