import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Specialty } from '../../domain/models';
import { IconComponent } from './icon.component';

@Component({
  selector: 'v-specialty-card',
  imports: [RouterLink, IconComponent],
  templateUrl: './specialty-card.component.html',
})
export class SpecialtyCardComponent {
  readonly specialty = input.required<Specialty>();
}
