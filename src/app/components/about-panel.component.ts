import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';

@Component({
  selector: 'v-about-panel',
  imports: [RouterLink, IconComponent],
  templateUrl: './about-panel.component.html',
})
export class AboutPanelComponent {
  readonly standalonePage = input(false);
}
