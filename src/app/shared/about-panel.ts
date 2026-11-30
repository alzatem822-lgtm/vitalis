import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from './icon';

@Component({
  selector: 'v-about-panel',
  imports: [RouterLink, Icon],
  template: `
    <div class="container about-grid">
      <img
        class="about-photo"
        src="images/team.jpg"
        alt="A medical team together at a clinic"
        loading="lazy"
      />
      <div>
        <p class="eyebrow">About Vitalis</p>
        @if (standalonePage()) {
          <h1>Compassionate care, clinical excellence</h1>
        } @else {
          <h2>Compassionate care, clinical excellence</h2>
        }
        <p class="lead">
          We bring experienced specialists and modern diagnostic tools together to support you
          through every stage of your care.
        </p>
        <ul class="check-list">
          <li><v-icon name="check" [size]="17" /> Care from dedicated specialists</li>
          <li><v-icon name="check" [size]="17" /> Convenient locations across Bogotá</li>
          <li><v-icon name="check" [size]="17" /> Online appointment booking</li>
        </ul>
        <a class="button" [routerLink]="standalonePage() ? '/doctors' : '/about'">
          {{ standalonePage() ? 'Meet our doctors' : 'Get to know us' }}
        </a>
      </div>
    </div>
  `,
})
export class AboutPanel {
  readonly standalonePage = input(false);
}
