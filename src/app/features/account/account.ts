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
  template: `
    <section class="page-intro">
      <div class="container">
        <p class="eyebrow">My account</p>
        <h1>Hello, {{ auth.currentUser()?.fullName }}</h1>
        <p>{{ auth.currentUser()?.email }}</p>
      </div>
    </section>
    <div class="container section account-grid">
      <section class="panel account-panel" aria-labelledby="appointments-title">
        <h2 id="appointments-title">My appointments</h2>
        <a class="button" routerLink="/appointments/new"
          ><v-icon name="calendar" /> Book an appointment</a
        >
        @if (message()) {
          <p class="notice" role="status">{{ message() }}</p>
        }
        @if (!appointments().length) {
          <p class="empty">Your confirmed bookings will appear here.</p>
        }
        @for (appointment of appointments(); track appointment.id) {
          <article class="appointment-row">
            <h3>{{ catalog.doctor(appointment.doctorId)?.fullName ?? 'Doctor' }}</h3>
            <p>
              {{ catalog.clinic(appointment.clinicId)?.name ?? 'Clinic' }} ·
              {{ appointment.date | date: 'MMM d, y' }} at {{ appointment.time }}
            </p>
            <div class="actions">
              <span class="status-tag" [class.cancelled]="appointment.status === 'cancelled'">{{
                appointment.status === 'cancelled' ? 'Cancelled' : 'Confirmed'
              }}</span>
              @if (
                appointment.status === 'confirmed' &&
                future(appointment.date, appointment.time) &&
                pending() !== appointment.id
              ) {
                <button type="button" class="text-button" (click)="pending.set(appointment.id)">
                  Cancel appointment
                </button>
              }
            </div>
            @if (pending() === appointment.id) {
              <div class="cancel-box">
                <p>Cancel this appointment? The time will become available again.</p>
                <div class="actions">
                  <button
                    type="button"
                    class="button button-outline"
                    [disabled]="busy()"
                    (click)="pending.set(null)"
                  >
                    Keep appointment
                  </button>
                  <button
                    type="button"
                    class="button button-danger"
                    [disabled]="busy()"
                    (click)="cancel(appointment.id)"
                  >
                    Confirm cancellation
                  </button>
                </div>
              </div>
            }
          </article>
        }
      </section>
      <v-favorite-list />
    </div>
  `,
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
