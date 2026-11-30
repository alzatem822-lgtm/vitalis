import { TestBed } from '@angular/core/testing';
import { AppointmentsService, isFutureSlot } from './appointments.service';
import { AuthService } from './auth.service';

describe('AppointmentsService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { currentUser: () => ({ id: 'demo-user' }) },
        },
      ],
    });
  });

  it('rejects past dates and impossible dates', () => {
    const now = new Date(2030, 0, 10, 12);
    expect(isFutureSlot('2030-01-10', '10:00', now)).toBe(false);
    expect(isFutureSlot('2030-02-31', '13:00', now)).toBe(false);
    expect(isFutureSlot('2030-01-10', '13:00', now)).toBe(true);
  });

  it('rejects booked doctor slots across clinics and reopens a cancelled slot', async () => {
    const service = TestBed.inject(AppointmentsService);
    const booking = { doctorId: 'elina', clinicId: 'chico', date: '2099-01-15', time: '09:00' };
    const saved = await service.book(booking);
    await expect(service.book({ ...booking, clinicId: 'usaquen' })).rejects.toThrow(
      'already booked',
    );
    await service.cancel(saved.id);
    await expect(service.book({ ...booking, clinicId: 'usaquen' })).resolves.toMatchObject({
      status: 'confirmed',
      userId: 'demo-user',
    });
  });
});
