import { browserProviders } from '../infrastructure/browser.providers';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { AppointmentsService } from './appointments.service';
import { isFutureSlot } from '../domain/appointment-rules';
import { AuthService } from './auth.service';
import { Booking, User } from '../domain/models';

const KEY = 'vitalis.appointments.v1';
const patient: User = { id: 'patient-one', fullName: 'Patient One', email: 'one@example.test' };
const otherPatient: User = {
  id: 'patient-two',
  fullName: 'Patient Two',
  email: 'two@example.test',
};
const booking: Booking = {
  doctorId: 'elina',
  clinicId: 'chico',
  date: '2099-01-15',
  time: '09:00',
};

describe('AppointmentsService', () => {
  const currentUser = signal<User | null>(patient);
  beforeEach(() => {
    localStorage.clear();
    currentUser.set(patient);
    TestBed.configureTestingModule({
      providers: [
        ...browserProviders,
        {
          provide: AuthService,
          useValue: { currentUser },
        },
      ],
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it('rejects past dates and impossible dates', () => {
    const now = new Date(2030, 0, 10, 12);
    expect(isFutureSlot('2030-01-10', '10:00', now)).toBe(false);
    expect(isFutureSlot('2030-02-31', '13:00', now)).toBe(false);
    expect(isFutureSlot('2030-01-10', '13:30', now)).toBe(false);
    expect(isFutureSlot('not-a-date', '13:00', now)).toBe(false);
    expect(isFutureSlot('2030-01-10', '13:00', now)).toBe(true);
  });

  it('rejects booked doctor slots across clinics and reopens a cancelled slot', async () => {
    const service = TestBed.inject(AppointmentsService);
    const saved = await service.book(booking);
    await expect(service.book({ ...booking, clinicId: 'usaquen' })).rejects.toThrow(
      'already booked',
    );
    await service.cancel(saved.id);
    await expect(service.book({ ...booking, clinicId: 'usaquen' })).resolves.toMatchObject({
      status: 'confirmed',
      userId: patient.id,
    });
  });

  it('persists a booking and restores it when the service is recreated', async () => {
    const service = TestBed.inject(AppointmentsService);
    const saved = await service.book(booking);
    const restored = TestBed.runInInjectionContext(() => new AppointmentsService());
    expect(restored.forCurrentUser()).toEqual([saved]);
    expect(restored.availableTimes(booking.doctorId, booking.date)).not.toContain(booking.time);
  });

  it('rejects an invalid doctor or clinic and does not offer times for an unknown doctor', async () => {
    const service = TestBed.inject(AppointmentsService);
    expect(service.availableTimes('unknown', booking.date)).toEqual([]);
    for (const invalid of [
      { ...booking, doctorId: 'unknown' },
      { ...booking, clinicId: 'unknown' },
      { ...booking, clinicId: 'teusaquillo' },
    ]) {
      await expect(service.book(invalid)).rejects.toThrow('Choose a clinic');
    }
    expect(service.forCurrentUser()).toEqual([]);
  });

  it('rechecks persistent slots so a second service cannot double-book them', async () => {
    const firstTab = TestBed.inject(AppointmentsService);
    const secondTab = TestBed.runInInjectionContext(() => new AppointmentsService());
    await firstTab.book(booking);
    await expect(secondTab.book(booking)).rejects.toThrow('already booked');
    expect(secondTab.availableTimes(booking.doctorId, booking.date)).not.toContain(booking.time);
  });

  it('isolates account histories and rejects cancellation of another account booking', async () => {
    const service = TestBed.inject(AppointmentsService);
    const first = await service.book(booking);
    currentUser.set(otherPatient);
    expect(service.forCurrentUser()).toEqual([]);
    await expect(service.cancel(first.id)).rejects.toThrow('not available in your account');
    const second = await service.book({ ...booking, time: '10:00' });
    expect(service.forCurrentUser()).toEqual([second]);
    currentUser.set(patient);
    expect(service.forCurrentUser()).toEqual([first]);
  });

  it('rejects booking and cancellation without a session', async () => {
    const service = TestBed.inject(AppointmentsService);
    const saved = await service.book(booking);
    currentUser.set(null);
    await expect(service.book({ ...booking, time: '10:00' })).rejects.toThrow('Sign in');
    await expect(service.cancel(saved.id)).rejects.toThrow('Sign in');
    expect(service.forCurrentUser()).toEqual([]);
    currentUser.set(patient);
    expect(service.forCurrentUser()[0].status).toBe('confirmed');
  });

  it('rejects expired appointments and leaves failed writes out of the visible account', async () => {
    const service = TestBed.inject(AppointmentsService);
    await expect(service.book({ ...booking, date: '2000-01-01' })).rejects.toThrow('future');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError');
    });
    await expect(service.book(booking)).rejects.toThrow();
    expect(service.forCurrentUser()).toEqual([]);
  });

  it('does not cancel a past appointment and ignores malformed stored data', async () => {
    localStorage.setItem(KEY, '{broken json');
    const service = TestBed.inject(AppointmentsService);
    expect(service.forCurrentUser()).toEqual([]);
    localStorage.setItem(
      KEY,
      JSON.stringify([
        { ...booking, date: '2000-01-01', id: 'old', userId: patient.id, status: 'confirmed' },
        { id: 'broken' },
      ]),
    );
    await expect(service.cancel('old')).rejects.toThrow('Only future appointments');
  });
});
