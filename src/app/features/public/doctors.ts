import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { DoctorCard } from '../../shared/doctor-card';

@Component({
  imports: [DoctorCard],
  template: `
    <section class="page-intro">
      <div class="container">
        <p class="eyebrow">Our medical team</p>
        <h1>Find your doctor</h1>
        <p>Browse our specialists and book a visit at a clinic near you.</p>
      </div>
    </section>
    <section class="section container" aria-label="Doctor directory">
      <div class="filter-row">
        <div class="field">
          <label for="specialty-filter">Filter by specialty</label>
          <select id="specialty-filter" [value]="selected()" (change)="filter($event)">
            <option value="">All specialties</option>
            @for (item of specialties; track item.id) {
              <option [value]="item.id">{{ item.name }}</option>
            }
          </select>
        </div>
        <p role="status">
          {{ visibleDoctors().length }}
          {{ visibleDoctors().length === 1 ? 'doctor' : 'doctors' }} available
        </p>
      </div>
      <div class="grid-three">
        @for (doctor of visibleDoctors(); track doctor.id) {
          <v-doctor-card [doctor]="doctor" />
        }
      </div>
    </section>
  `,
})
export class Doctors {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly specialties = this.catalog.getSpecialties();
  readonly selected = computed(() => {
    const id = this.params().get('specialtyId');
    return this.specialties.some((item) => item.id === id) ? id : '';
  });
  readonly visibleDoctors = computed(() =>
    this.catalog
      .getDoctors()
      .filter((doctor) => !this.selected() || doctor.specialtyId === this.selected()),
  );

  filter(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { specialtyId: id || null },
    });
  }
}
