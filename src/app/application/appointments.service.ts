import { inject, Injectable, signal } from '@angular/core';
import { Appointment, Booking } from '../domain/models';
import { AuthService } from './auth.service';
import { CatalogService } from './catalog.service';
import { hasStringFields } from '../domain/record-validation';
import { isFutureSlot, slotTaken, APPOINTMENT_TIMES } from '../domain/appointment-rules';
import { SecurityPort, StoragePort } from './ports';

const APPOINTMENTS_STORAGE_KEY = 'vitalis.appointments.v1';
function isAppointment(value: unknown): value is Appointment {
  return (
    hasStringFields(value, ['id', 'userId', 'doctorId', 'clinicId', 'date', 'time', 'status']) &&
    (value['status'] === 'confirmed' || value['status'] === 'cancelled')
  );
}

@Injectable({ providedIn: 'root' })
export class AppointmentsService {
  private readonly storage = inject(StoragePort);
  private readonly security = inject(SecurityPort);
  private readonly auth = inject(AuthService);
  private readonly catalog = inject(CatalogService);
  private readonly records = signal(this.storage.readList(APPOINTMENTS_STORAGE_KEY, isAppointment));

  forCurrentUser(): Appointment[] {
    const id = this.auth.currentUser()?.id;
    return this.records().filter((item) => item.userId === id);
  }

  availableTimes(doctorId: string, date: string): string[] {
    if (!this.catalog.doctor(doctorId)) return [];
    return APPOINTMENT_TIMES.filter(
      (time) =>
        isFutureSlot(date, time) &&
        !slotTaken(this.records(), { doctorId, date, time, clinicId: '' }),
    );
  }

  // Availability is checked again when saving because another tab may book first.
  async book(booking: Booking): Promise<Appointment> {
    return this.storage.runExclusive(APPOINTMENTS_STORAGE_KEY, () => {
      const user = this.auth.currentUser();
      if (!user) throw new Error('Sign in to book an appointment.');
      if (
        !this.catalog.clinic(booking.clinicId) ||
        !this.catalog.doctor(booking.doctorId)?.clinicIds.includes(booking.clinicId)
      ) {
        throw new Error('Choose a clinic where this doctor is available.');
      }
      if (!isFutureSlot(booking.date, booking.time))
        throw new Error('Choose a future appointment time.');
      const records = this.storage.readList(APPOINTMENTS_STORAGE_KEY, isAppointment);
      if (slotTaken(records, booking)) {
        this.records.set(records);
        throw new Error('This time is already booked. Choose another time.');
      }
      const appointment: Appointment = {
        ...booking,
        id: this.security.createId(),
        userId: user.id,
        status: 'confirmed',
      };
      this.save([...records, appointment]);
      return appointment;
    });
  }

  // A patient can cancel only their own future appointments.
  async cancel(id: string): Promise<void> {
    return this.storage.runExclusive(APPOINTMENTS_STORAGE_KEY, () => {
      const user = this.auth.currentUser();
      if (!user) throw new Error('Sign in to cancel an appointment.');
      const records = this.storage.readList(APPOINTMENTS_STORAGE_KEY, isAppointment);
      const appointment = records.find((item) => item.id === id && item.userId === user.id);
      if (!appointment) throw new Error('This appointment is not available in your account.');
      if (appointment.status === 'cancelled') return;
      if (!isFutureSlot(appointment.date, appointment.time)) {
        throw new Error('Only future appointments can be cancelled.');
      }
      this.save(records.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)));
    });
  }

  private save(records: Appointment[]): void {
    this.storage.writeList(APPOINTMENTS_STORAGE_KEY, records);
    this.records.set(records);
  }
}
