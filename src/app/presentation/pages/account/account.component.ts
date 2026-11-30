import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppointmentsService } from '../../../application/appointments.service';
import { isFutureSlot } from '../../../domain/appointment-rules';
import { AuthService } from '../../../application/auth.service';
import { CatalogService } from '../../../application/catalog.service';
import { IconComponent } from '../../components/icon.component';
import { FavoriteListComponent } from './favorite-list.component';

@Component({
  imports: [DatePipe, RouterLink, IconComponent, FavoriteListComponent],
  templateUrl: './account.component.html',
})
export class AccountComponent {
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
