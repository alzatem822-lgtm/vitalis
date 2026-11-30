import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Doctor } from '../../domain/models';
import { IconComponent } from './icon.component';

@Component({
  selector: 'v-doctor-card',
  imports: [RouterLink, IconComponent],
  templateUrl: './doctor-card.component.html',
})
export class DoctorCardComponent {
  readonly doctor = input.required<Doctor>();
}
