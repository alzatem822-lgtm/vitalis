import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppointmentsService } from '../services/appointments.service';
import { isFutureSlot } from '../services/appointments.service';
import { AuthService } from '../services/auth.service';
import { CatalogService } from '../services/catalog.service';
import { IconComponent } from '../components/icon.component';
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
  readonly message = signal('');

  cancel(id: string): void {
    try {
      this.service.cancel(id);
      this.pending.set(null);
      this.message.set('Appointment cancelled.');
    } catch {
      this.message.set('The appointment could not be cancelled. Please try again.');
    }
  }
}
