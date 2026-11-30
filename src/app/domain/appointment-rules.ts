import { Appointment, Booking } from './models';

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
