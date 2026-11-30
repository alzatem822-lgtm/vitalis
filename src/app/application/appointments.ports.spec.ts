import { TestBed } from '@angular/core/testing';
import { AppointmentsService } from './appointments.service';
import { AuthService } from './auth.service';
import { CatalogPort, SecurityPort, StoragePort } from './ports';

describe('Booking through replaceable ports', () => {
  it('books and cancels using memory storage without browser adapters', async () => {
    let savedRecords: unknown[] = [];
    const storage: StoragePort = {
      readList: (_key, isRecord) => savedRecords.filter(isRecord),
      readText: () => null,
      writeText: () => undefined,
      writeList: (_key, records) => {
        savedRecords = records;
      },
      remove: () => undefined,
      runExclusive: async (_key, operation) => operation(),
    };
    const security: SecurityPort = {
      createId: () => 'memory-booking',
      createSalt: () => 'unused',
      passwordDigest: async () => 'unused',
    };
    const catalog: CatalogPort = {
      getDoctors: () => [
        {
          id: 'doctor',
          fullName: 'Demo Doctor',
          role: 'Physician',
          specialtyId: 'general',
          clinicIds: ['clinic'],
          imageUrl: '',
        },
      ],
      getClinics: () => [
        { id: 'clinic', name: 'Demo Clinic', address: 'Demo address', latitude: 0, longitude: 0 },
      ],
      getSpecialties: () => [],
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: StoragePort, useValue: storage },
        { provide: SecurityPort, useValue: security },
        { provide: CatalogPort, useValue: catalog },
        { provide: AuthService, useValue: { currentUser: () => ({ id: 'patient' }) } },
      ],
    });
    const service = TestBed.inject(AppointmentsService);
    const booking = await service.book({
      doctorId: 'doctor',
      clinicId: 'clinic',
      date: '2099-01-15',
      time: '09:00',
    });
    expect(booking.id).toBe('memory-booking');
    expect(service.forCurrentUser()).toHaveLength(1);
    await service.cancel(booking.id);
    expect(service.forCurrentUser()[0].status).toBe('cancelled');
  });
});
