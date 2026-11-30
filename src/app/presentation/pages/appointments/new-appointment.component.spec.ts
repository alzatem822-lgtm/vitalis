import { browserProviders } from '../../../infrastructure/browser.providers';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { AppointmentsService } from '../../../application/appointments.service';
import { AuthService } from '../../../application/auth.service';
import { NewAppointmentComponent } from './new-appointment.component';

describe('Appointment booking flow', () => {
  function create(params: Record<string, string> = {}) {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [NewAppointmentComponent],
      providers: [
        ...browserProviders,
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(params) } },
        },
        { provide: AuthService, useValue: { currentUser: () => ({ id: 'patient-one' }) } },
      ],
    });
    return TestBed.createComponent(NewAppointmentComponent);
  }

  it('handles invalid link parameters and keeps clinic choices compatible with the doctor', () => {
    const fixture = create({ doctorId: 'unknown', clinicId: 'unknown', specialtyId: 'unknown' });
    const page = fixture.componentInstance;
    expect(page.form.controls.doctorId.value).toBe('');
    expect(page.doctorOptions).toHaveLength(6);
    page.form.patchValue({ doctorId: 'olivia', clinicId: 'chico', time: '09:00' });
    page.updateDoctor();
    expect(page.form.controls.clinicId.value).toBe('teusaquillo');
    expect(page.form.controls.time.value).toBe('');
    expect(page.clinicOptions().map((clinic) => clinic.id)).toEqual(['teusaquillo']);
  });

  it('reviews before saving, persists confirmation once and allows editing before confirmation', async () => {
    const fixture = create({ doctorId: 'elina' });
    const page = fixture.componentInstance;
    const service = TestBed.inject(AppointmentsService);
    page.form.patchValue({ clinicId: 'chico', date: '2099-01-15', time: '09:00' });
    page.reviewBooking();
    expect(page.review()?.doctorId).toBe('elina');
    expect(service.forCurrentUser()).toEqual([]);
    page.edit();
    expect(page.review()).toBeNull();
    page.reviewBooking();
    await page.confirm(page.review()!);
    await page.confirm(page.review()!);
    fixture.detectChanges();
    expect(service.forCurrentUser()).toHaveLength(1);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Appointment confirmed');
  });

  it('reports a newly occupied slot and lets the patient return to the form', async () => {
    const fixture = create({ doctorId: 'elina' });
    const page = fixture.componentInstance;
    page.form.patchValue({ clinicId: 'chico', date: '2099-01-15', time: '09:00' });
    page.reviewBooking();
    await TestBed.inject(AppointmentsService).book(page.review()!);
    await page.confirm(page.review()!);
    expect(page.error()).toContain('already booked');
    expect(page.confirmed()).toBeNull();
    expect(page.busy()).toBe(false);
    page.edit();
    expect(page.review()).toBeNull();
    expect(page.times()).not.toContain('09:00');
  });

  it('does not review an incompatible clinic or a past date', () => {
    const fixture = create({ doctorId: 'elina' });
    const page = fixture.componentInstance;
    page.form.patchValue({ clinicId: 'teusaquillo', date: '2099-01-15', time: '09:00' });
    page.reviewBooking();
    expect(page.review()).toBeNull();
    expect(page.error()).toContain('clinic');
    page.form.patchValue({ clinicId: 'chico', date: '2000-01-01' });
    page.reviewBooking();
    expect(page.review()).toBeNull();
    expect(page.error()).toContain('future');
  });
});
