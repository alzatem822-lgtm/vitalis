import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Doctor } from '../core/models';
import { Icon } from './icon';

@Component({
  selector: 'v-doctor-card',
  imports: [RouterLink, Icon],
  template: `
    <article class="doctor-card">
      <div class="doctor-photo">
        <img
          [src]="doctor().imageUrl"
          [alt]="doctor().fullName + ' (illustrative portrait)'"
          loading="lazy"
        />
      </div>
      <div class="doctor-info">
        <div>
          <h3>{{ doctor().fullName }}</h3>
          <p>{{ doctor().role }}</p>
        </div>
        <a
          class="icon-button"
          [routerLink]="['/appointments/new']"
          [queryParams]="{ doctorId: doctor().id }"
          [attr.aria-label]="'Book appointment with ' + doctor().fullName"
          ><v-icon name="arrow" [size]="19"
        /></a>
      </div>
    </article>
  `,
})
export class DoctorCard {
  readonly doctor = input.required<Doctor>();
}
