import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Specialty } from '../core/models';
import { Icon } from './icon';

@Component({
  selector: 'v-specialty-card',
  imports: [RouterLink, Icon],
  template: `
    <a class="specialty-card" routerLink="/doctors" [queryParams]="{ specialtyId: specialty().id }">
      <span class="specialty-icon"><v-icon [name]="specialty().icon" [size]="25" /></span>
      <h3>{{ specialty().name }}</h3>
      <p>{{ specialty().description }}</p>
      <span class="specialty-link">Find a doctor <v-icon name="chevron" [size]="16" /></span>
    </a>
  `,
})
export class SpecialtyCard {
  readonly specialty = input.required<Specialty>();
}
