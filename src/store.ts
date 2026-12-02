import { Injectable, signal } from '@angular/core';
import { clinics, doctors } from './catalog';

interface User {
  id: string;
  fullName: string;
  email: string;
}

interface Credentials extends User {
  salt: string;
  hash: string;
}

export interface Slot {
  doctorId: string;
  clinicId: string;
  date: string;
  time: string;
}

export interface Appointment extends Slot {
  id: string;
  status: 'confirmed' | 'cancelled';
  userId: string;
}

export const times = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];

export function localDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return [year, month, day].join('-');
}

@Injectable({ providedIn: 'root' })
export class DemoStore {
  private readonly usersKey = 'vitalis-simple.users';
  private readonly sessionKey = 'vitalis-simple.session';
  private readonly appointmentsKey = 'vitalis-simple.appointments';
  private readonly session = signal(this.restoreSession());
  readonly user = this.session.asReadonly();

  private read<T>(key: string, fallback: T): T {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
    } catch {
      return fallback;
    }
  }

  private readList<T>(key: string): T[] {
    const value = this.read<T[]>(key, []);
    return Array.isArray(value) ? value.filter(item => item != null) : [];
  }

  private write(key: string, value: unknown) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  private restoreSession(): User | null {
    const id = this.read(this.sessionKey, '');
    const saved = this.readList<Credentials>(this.usersKey).find(user => user.id === id);
    return saved ? { id: saved.id, fullName: saved.fullName, email: saved.email } : null;
  }

  private signIn({ id, fullName, email }: User) {
    this.write(this.sessionKey, id);
    this.session.set({ id, fullName, email });
  }

  private async passwordHash(password: string, salt: string) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({
      name: 'PBKDF2', salt: encoder.encode(salt), iterations: 600000, hash: 'SHA-256',
    }, key, 256);
    return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  async register(fullName: string, email: string, password: string) {
    email = email.trim().toLowerCase();
    const salt = crypto.randomUUID();
    const hash = await this.passwordHash(password, salt);
    const users = this.readList<Credentials>(this.usersKey);
    if (users.some(user => user.email === email)) throw new Error('This email already has an account.');
    const user = { id: crypto.randomUUID(), fullName: fullName.trim(), email, salt, hash };
    this.write(this.usersKey, [...users, user]);
    this.signIn(user);
  }

  async login(email: string, password: string) {
    const user = this.readList<Credentials>(this.usersKey).find(item => item.email === email.trim().toLowerCase());
    if (!user || await this.passwordHash(password, user.salt) !== user.hash) {
      throw new Error('The email or password is incorrect.');
    }
    this.signIn(user);
  }

  logout() {
    localStorage.removeItem(this.sessionKey);
    this.session.set(null);
  }

  private appointments() {
    return this.readList<Appointment>(this.appointmentsKey);
  }

  myAppointments() {
    return this.appointments()
      .filter(item => item.userId === this.user()?.id)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }

  slotAvailable(slot: Slot) {
    return !this.appointments().some(item => item.status === 'confirmed' &&
      item.doctorId === slot.doctorId && item.date === slot.date && item.time === slot.time);
  }

  book(slot: Slot) {
    const user = this.user();
    if (!user) throw new Error('Sign in to book an appointment.');
    const validClinic = doctors.some(doctor => doctor.id === slot.doctorId && doctor.clinicIds.includes(slot.clinicId));
    if (!validClinic || !times.includes(slot.time)) throw new Error('Choose a valid doctor, clinic and time.');
    const date = new Date(slot.date + 'T' + slot.time);
    if (!Number.isFinite(date.getTime()) || date <= new Date()) throw new Error('Choose a future date and time.');
    if (!this.slotAvailable(slot)) throw new Error('This time is already booked. Choose another time.');
    this.write(this.appointmentsKey, [...this.appointments(), {
      ...slot, id: crypto.randomUUID(), userId: user.id, status: 'confirmed',
    }]);
  }

  cancel(id: string) {
    this.write(this.appointmentsKey, this.appointments().map(item =>
      item.id === id && item.userId === this.user()?.id ? { ...item, status: 'cancelled' } : item));
  }

  favorites() {
    const user = this.user();
    return user ? this.readList<string>('vitalis-simple.favorites.' + user.id).filter(id => doctors.some(doctor => doctor.id === id)) : [];
  }

  saveFavorites(ids: string[]) {
    const user = this.user();
    if (user) this.write('vitalis-simple.favorites.' + user.id, ids);
  }

  toggleFavorite(id: string) {
    const favorites = this.favorites();
    this.saveFavorites(favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id]);
  }
}

@Injectable({ providedIn: 'root' })
export class Cookies {
  private readonly consentKey = 'vitalis-simple-consent';
  private readonly clinicKey = 'vitalis-simple-clinic';
  readonly consent = signal(this.get(this.consentKey));
  readonly clinic = signal(this.get(this.clinicKey) ?? '');

  private get(name: string): string | null {
    const value = document.cookie.split('; ').find(part => part.startsWith(name + '='));
    try {
      return value ? decodeURIComponent(value.slice(name.length + 1)) : null;
    } catch {
      return null;
    }
  }

  private set(name: string, value: string, seconds = 60 * 60 * 24 * 30) {
    document.cookie = name + '=' + encodeURIComponent(value) + '; Path=/; SameSite=Lax; Max-Age=' + seconds;
  }

  choose(allow: boolean) {
    const choice = allow ? 'accepted' : 'declined';
    this.set(this.consentKey, choice);
    this.consent.set(choice);
    if (allow && this.clinic()) this.set(this.clinicKey, this.clinic());
  }

  rememberClinic(id: string) {
    this.clinic.set(id);
    if (this.consent() === 'accepted') {
      if (id) this.set(this.clinicKey, id);
      else this.set(this.clinicKey, '', 0);
    }
  }

  reset() {
    this.set(this.consentKey, '', 0);
    this.set(this.clinicKey, '', 0);
    this.consent.set(null);
    this.clinic.set('');
  }
}

export interface ClinicLocationResult {
  clinicId: string;
  distance: number;
  latitude: number;
  longitude: number;
}

@Injectable({ providedIn: 'root' })
export class ClinicLocation {
  nearest() {
    return new Promise<ClinicLocationResult>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Location is unavailable in this browser. Choose a clinic manually.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        const radians = Math.PI / 180;
        const distances = clinics.map(clinic => {
          const lat = (clinic.latitude - coords.latitude) * radians / 2;
          const lng = (clinic.longitude - coords.longitude) * radians / 2;
          const a = Math.sin(lat) ** 2 +
            Math.cos(coords.latitude * radians) * Math.cos(clinic.latitude * radians) * Math.sin(lng) ** 2;
          return { clinicId: clinic.id, distance: 12742 * Math.asin(Math.sqrt(Math.min(1, a))) };
        });
        const nearest = distances.sort((a, b) => a.distance - b.distance)[0];
        resolve({ ...nearest, latitude: coords.latitude, longitude: coords.longitude });
      }, error => {
        const message = error.code === 1 ? 'Location permission was denied.' :
          error.code === 3 ? 'The location request timed out.' : 'Your location could not be found.';
        reject(new Error(message + ' Choose a clinic manually or try again.'));
      }, { timeout: 9000 });
    });
  }
}
