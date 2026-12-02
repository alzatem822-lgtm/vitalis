import { inject, Injectable, signal } from '@angular/core';
import { Appointment, Booking } from '../models';
import { AuthService } from './auth.service';
import { CatalogService } from './catalog.service';
import { readList, writeList } from './storage';

const APPOINTMENTS_KEY = 'vitalis.appointments.v1';

@Injectable({ providedIn: 'root' })
export class AppointmentsService {
  private readonly auth = inject(AuthService);
  private readonly catalog = inject(CatalogService);
  private readonly records = signal(readList<Appointment>(APPOINTMENTS_KEY));

  forCurrentUser(): Appointment[] {
    return this.records().filter((item) => item.userId === this.auth.currentUser()?.id);
  }

  availableTimes(doctorId: string, date: string): string[] {
    if (!this.catalog.doctor(doctorId)) return [];
    return APPOINTMENT_TIMES.filter(
      (time) =>
        isFutureSlot(date, time) &&
        !slotTaken(this.records(), { doctorId, date, time, clinicId: '' }),
    );
  }

  book(booking: Booking): Appointment {
    const user = this.auth.currentUser();
    if (!user) throw new Error('Sign in to book an appointment.');
    const doctor = this.catalog.doctor(booking.doctorId);
    if (!this.catalog.clinic(booking.clinicId) || !doctor?.clinicIds.includes(booking.clinicId)) {
      throw new Error('Choose a clinic where this doctor is available.');
    }
    if (!isFutureSlot(booking.date, booking.time)) {
      throw new Error('Choose a future appointment time.');
    }
    // Read again at confirmation because availability may have changed.
    const records = readList<Appointment>(APPOINTMENTS_KEY);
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
  }

  cancel(id: string): void {
    const records = readList<Appointment>(APPOINTMENTS_KEY);
    const appointment = records.find(
      (item) => item.id === id && item.userId === this.auth.currentUser()?.id,
    );
    if (!appointment) throw new Error('This appointment is not available in your account.');
    if (appointment.status === 'cancelled') return;
    if (!isFutureSlot(appointment.date, appointment.time)) {
      throw new Error('Only future appointments can be cancelled.');
    }
    this.save(records.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)));
  }

  private save(records: Appointment[]): void {
    writeList(APPOINTMENTS_KEY, records);
    this.records.set(records);
  }
}

// One schedule feeds both form choices and final booking checks.
export const APPOINTMENT_TIMES = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
];
export function localDate(now = new Date()): string {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
}

export function isFutureSlot(date: string, time: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !APPOINTMENT_TIMES.includes(time)) return false;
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
