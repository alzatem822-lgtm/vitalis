import { Component, inject } from '@angular/core';
import { CatalogService } from '../../core/catalog.service';
import { SpecialtyCard } from '../../shared/specialty-card';

@Component({
  imports: [SpecialtyCard],
  template: `
    <section class="page-intro">
      <div class="container">
        <p class="eyebrow">Vitalis departments</p>
        <h1>Specialties</h1>
        <p>Choose a specialty to see the doctors available for booking.</p>
      </div>
    </section>
    <section class="section container" aria-label="Specialty directory">
      <div class="grid-four">
        @for (item of specialties; track item.id) {
          <v-specialty-card [specialty]="item" />
        }
      </div>
    </section>
  `,
})
export class Specialties {
  readonly specialties = inject(CatalogService).getSpecialties();
}
