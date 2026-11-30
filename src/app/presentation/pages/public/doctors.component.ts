import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogService } from '../../../application/catalog.service';
import { DoctorCardComponent } from '../../components/doctor-card.component';

@Component({
  imports: [DoctorCardComponent],
  templateUrl: './doctors.component.html',
})
export class DoctorsComponent {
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
