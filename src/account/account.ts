import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { clinicName, clinics, doctors } from '../shared/catalog';
import { Cookies, DemoStore, Slot, localDate, times } from '../shared/store';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './booking.html',
})
export class BookingPage {
  private readonly store = inject(DemoStore);
  private readonly params = inject(ActivatedRoute).snapshot.queryParamMap;
  private readonly preferred = this.params.get('clinicId') || inject(Cookies).clinic();
  private readonly initialDoctor = doctors.find(doctor => doctor.id === this.params.get('doctorId'))
    ?? doctors.find(doctor => doctor.specialtyId === this.params.get('specialtyId'))
    ?? doctors.find(doctor => doctor.clinicIds.includes(this.preferred));
  readonly doctors = doctors;
  readonly today = localDate();
  readonly form = inject(FormBuilder).nonNullable.group({
    doctorId: [this.initialDoctor?.id ?? '', Validators.required],
    clinicId: [this.initialDoctor?.clinicIds.includes(this.preferred) ? this.preferred : '', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
  });
  private readonly fields = signal(this.form.value);
  readonly availableClinics = computed(() => {
    const doctor = doctors.find(item => item.id === this.fields().doctorId);
    return clinics.filter(clinic => doctor?.clinicIds.includes(clinic.id));
  });
  readonly availableTimes = computed(() => {
    const { doctorId = '', clinicId = '', date = '' } = this.fields();
    if (!doctorId || !date) return [];
    return times.filter(time => new Date(date + 'T' + time) > new Date() &&
      this.store.slotAvailable({ doctorId, clinicId, date, time }));
  });
  readonly review = signal<Slot | null>(null);
  readonly booked = signal<Slot | null>(null);
  readonly error = signal('');
  doctorName = (id: string) => doctors.find(doctor => doctor.id === id)?.fullName;
  readonly clinicName = clinicName;

  constructor() {
    const changes = this.form.valueChanges.subscribe(value => this.fields.set(value));
    inject(DestroyRef).onDestroy(() => changes.unsubscribe());
  }

  changeDoctor(doctorId: string) {
    const doctor = doctors.find(item => item.id === doctorId);
    const clinicId = this.form.controls.clinicId.value || this.preferred;
    this.form.patchValue({ clinicId: doctor?.clinicIds.includes(clinicId) ? clinicId : '', time: '' });
  }

  reviewBooking() {
    this.error.set('');
    if (this.form.valid) this.review.set(this.form.getRawValue());
  }

  confirm(slot: Slot) {
    try {
      this.store.book(slot);
      this.review.set(null);
      this.booked.set(slot);
    } catch (error) {
      this.error.set((error as Error).message);
      this.review.set(null);
      this.form.controls.time.reset();
    }
  }
}

@Component({ imports: [RouterLink], templateUrl: './account.html' })
export class AccountPage {
  readonly store = inject(DemoStore);
  readonly appointments = signal(this.store.myAppointments());
  readonly favoriteIds = signal(this.store.favorites());
  readonly otherDoctors = computed(() => doctors.filter(doctor => !this.favoriteIds().includes(doctor.id)));
  readonly favoriteDoctors = computed(() => this.favoriteIds().flatMap(id => doctors.filter(doctor => doctor.id === id)));
  readonly dragging = signal<number | null>(null);
  readonly target = signal<number | null>(null);
  readonly feedback = signal('');
  readonly cancelId = signal<string | null>(null);
  doctorName = (id: string) => doctors.find(doctor => doctor.id === id)?.fullName;
  readonly clinicName = clinicName;

  cancel(id: string) {
    this.store.cancel(id);
    this.appointments.set(this.store.myAppointments());
    this.cancelId.set(null);
  }

  add(id: string) {
    if (!id) return;
    this.store.toggleFavorite(id);
    this.favoriteIds.set(this.store.favorites());
    this.feedback.set(this.doctorName(id) + ' added to favorites.');
  }

  remove(id: string) {
    this.store.toggleFavorite(id);
    this.favoriteIds.set(this.store.favorites());
    this.feedback.set(this.doctorName(id) + ' removed from favorites.');
  }

  move(from: number, to: number) {
    const ids = [...this.favoriteIds()];
    if (from === to || to < 0 || to >= ids.length) return;
    const [id] = ids.splice(from, 1);
    ids.splice(to, 0, id);
    this.store.saveFavorites(ids);
    this.favoriteIds.set(ids);
    this.feedback.set(this.doctorName(id) + ' moved to position ' + (to + 1) + '.');
  }

  start(event: DragEvent, index: number) {
    if (!event.dataTransfer) return;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', this.favoriteIds()[index]);
    this.dragging.set(index);
  }

  over(event: DragEvent, index: number) {
    if (this.dragging() === null) return;
    event.preventDefault();
    this.target.set(index);
  }

  drop(event: DragEvent, index: number) {
    event.preventDefault();
    const from = this.dragging();
    if (from !== null) this.move(from, index);
    this.endDrag();
  }

  endDrag() {
    this.dragging.set(null);
    this.target.set(null);
  }
}
