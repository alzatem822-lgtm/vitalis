import { inject, Injectable, signal } from '@angular/core';
import { Appointment, Booking } from './models';
import { AuthService } from './auth.service';
import { CatalogService } from './catalog.service';
import { fields, locked, readList } from './storage';

const KEY = 'vitalis.appointments.v1';
export const TIMES = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];
function isAppointment(value: unknown): value is Appointment {
  return (
    fields(value, ['id', 'userId', 'doctorId', 'clinicId', 'date', 'time', 'status']) &&
    (value['status'] === 'confirmed' || value['status'] === 'cancelled')
  );
}

export function localDate(now = new Date()): string {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
}

export function isFutureSlot(date: string, time: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !TIMES.includes(time)) return false;
  const moment = new Date(`${date}T${time}:00`);
  return localDate(moment) === date && moment > now;
}

export function slotTaken(appointments: Appointment[], booking: Booking): boolean {
  return appointments.some(
    (item) =>
      item.status === 'confirmed' &&
      item.doctorId === booking.doctorId &&
      item.date === booking.date &&
      item.time === booking.time,
  );
}

@Injectable({ providedIn: 'root' })
export class AppointmentsService {
  private readonly auth = inject(AuthService);
  private readonly catalog = inject(CatalogService);
  private readonly records = signal(readList(KEY, isAppointment));

  forCurrentUser(): Appointment[] {
    const id = this.auth.currentUser()?.id;
    return this.records().filter((item) => item.userId === id);
  }

  availableTimes(doctorId: string, date: string): string[] {
    if (!this.catalog.doctor(doctorId)) return [];
    return TIMES.filter(
      (time) =>
        isFutureSlot(date, time) &&
        !slotTaken(this.records(), { doctorId, date, time, clinicId: '' }),
    );
  }

  async book(booking: Booking): Promise<Appointment> {
    return locked(KEY, () => {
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
      const records = readList(KEY, isAppointment);
      if (slotTaken(records, booking)) {
        this.records.set(records);
        throw new Error('This time is already booked. Choose another time.');
      }
      const appointment: Appointment = {
        ...booking,
        id: crypto.randomUUID(),
        userId: user.id,
        status: 'confirmed',
      };
      this.save([...records, appointment]);
      return appointment;
    });
  }

  async cancel(id: string): Promise<void> {
    return locked(KEY, () => {
      const user = this.auth.currentUser();
      if (!user) throw new Error('Sign in to cancel an appointment.');
      const records = readList(KEY, isAppointment);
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
    localStorage.setItem(KEY, JSON.stringify(records));
    this.records.set(records);
  }
}
