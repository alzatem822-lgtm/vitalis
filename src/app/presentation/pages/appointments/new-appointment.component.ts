import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AppointmentsService } from '../../../application/appointments.service';
import { localDate } from '../../../domain/appointment-rules';
import { CatalogService } from '../../../application/catalog.service';
import { CookieService } from '../../../application/cookie.service';
import { Appointment, Booking } from '../../../domain/models';
import { IconComponent } from '../../components/icon.component';

@Component({
  imports: [ReactiveFormsModule, RouterLink, DatePipe, IconComponent],
  templateUrl: './new-appointment.component.html',
})
export class NewAppointmentComponent {
  readonly catalog = inject(CatalogService);
  private readonly service = inject(AppointmentsService);
  private readonly cookies = inject(CookieService);
  private readonly params = inject(ActivatedRoute).snapshot.queryParamMap;
  private readonly doctorId = this.params.get('doctorId') ?? '';
  private readonly clinicId = this.catalog.clinic(this.params.get('clinicId') ?? '')?.id;
  private readonly specialtyId = this.catalog
    .getSpecialties()
    .find((item) => item.id === this.params.get('specialtyId'))?.id;
  readonly today = localDate();
  readonly doctorOptions = this.catalog
    .getDoctors()
    .filter(
      (doctor) =>
        doctor.id === this.doctorId ||
        ((!this.clinicId || doctor.clinicIds.includes(this.clinicId)) &&
          (!this.specialtyId || doctor.specialtyId === this.specialtyId)),
    );
  readonly form = inject(FormBuilder).nonNullable.group({
    doctorId: [
      this.doctorOptions.find((doctor) => doctor.id === this.doctorId)?.id ?? '',
      Validators.required,
    ],
    clinicId: [this.clinicId ?? this.cookies.clinic() ?? '', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
  });
  private readonly selection = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });
  readonly clinicOptions = computed(() => {
    const doctor = this.catalog.doctor(this.selection().doctorId ?? '');
    return this.catalog
      .getClinics()
      .filter((clinic) => !doctor || doctor.clinicIds.includes(clinic.id));
  });
  readonly times = computed(() => {
    const { doctorId, date } = this.selection();
    return doctorId && date ? this.service.availableTimes(doctorId, date) : [];
  });
  readonly review = signal<Booking | null>(null);
  readonly confirmed = signal<Appointment | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');

  constructor() {
    this.updateDoctor();
  }

  // A different doctor may require a different clinic and time.
  updateDoctor(): void {
    const doctor = this.catalog.doctor(this.form.controls.doctorId.value);
    if (doctor && !doctor.clinicIds.includes(this.form.controls.clinicId.value)) {
      this.form.controls.clinicId.setValue(
        doctor.clinicIds.length === 1 ? doctor.clinicIds[0] : '',
      );
    } else if (!this.catalog.clinic(this.form.controls.clinicId.value)) {
      this.form.controls.clinicId.setValue('');
    }
    this.form.controls.time.reset();
  }

  edit(): void {
    this.review.set(null);
    this.error.set('');
  }

  // Reviewing shows a summary without creating an appointment.
  reviewBooking(): void {
    this.error.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const booking = this.form.getRawValue();
    if (!this.clinicOptions().some((clinic) => clinic.id === booking.clinicId)) {
      this.error.set('Choose a clinic where this doctor is available.');
      return;
    }
    if (!this.times().includes(booking.time)) {
      this.error.set('Choose an available future appointment time.');
      return;
    }
    this.review.set(booking);
  }

  async confirm(booking: Booking): Promise<void> {
    if (this.busy() || this.confirmed()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      this.confirmed.set(await this.service.book(booking));
    } catch (error) {
      this.error.set(
        error instanceof Error ? error.message : 'Your appointment could not be saved.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
