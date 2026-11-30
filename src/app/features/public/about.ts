import { Component, inject } from '@angular/core';
import { CatalogService } from '../../core/catalog.service';
import { AboutPanel } from '../../shared/about-panel';
import { DoctorCard } from '../../shared/doctor-card';

@Component({
  imports: [AboutPanel, DoctorCard],
  template: `
    <section class="section tinted"><v-about-panel [standalonePage]="true" /></section>
    <section class="section container" aria-labelledby="team-title">
      <header class="section-heading">
        <h2 id="team-title">Our medical team</h2>
        <p>Meet some of the specialists available through Vitalis.</p>
      </header>
      <div class="grid-three">
        @for (doctor of team; track doctor.id) {
          <v-doctor-card [doctor]="doctor" />
        }
      </div>
    </section>
  `,
})
export class About {
  readonly team = inject(CatalogService).getDoctors().slice(0, 3);
}
