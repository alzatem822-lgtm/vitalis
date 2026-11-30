import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Clinic } from '../../domain/models';
import { IconComponent } from './icon.component';

@Component({
  selector: 'v-clinic-map',
  imports: [RouterLink, IconComponent],
  templateUrl: './clinic-map.component.html',
})
export class ClinicMapComponent {
  readonly clinic = input<Clinic>();
}
