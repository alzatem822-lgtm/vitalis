import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Clinic } from '../core/models';
import { Icon } from './icon';

@Component({
  selector: 'v-clinic-map',
  imports: [RouterLink, Icon],
  template: `
    <figure class="clinic-map">
      <img
        src="images/bogota-map.png"
        alt="Illustrative map showing the three Bogotá clinic areas"
        loading="lazy"
      />
      <figcaption>
        <v-icon name="pin" [size]="20" />
        <span
          ><strong>{{ clinic()?.name ?? 'Our clinics' }}</strong
          ><small>{{ clinic()?.address ?? 'Bogotá, Colombia' }}</small></span
        >
        @if (clinic(); as place) {
          <a
            [href]="
              'https://www.google.com/maps/search/?api=1&query=' +
              place.latitude +
              ',' +
              place.longitude
            "
            target="_blank"
            rel="noopener noreferrer"
            >Open map</a
          >
        } @else {
          <a routerLink="/contact">View clinics</a>
        }
      </figcaption>
      <span class="map-credit">Illustrative map</span>
    </figure>
  `,
})
export class ClinicMap {
  readonly clinic = input<Clinic>();
}
