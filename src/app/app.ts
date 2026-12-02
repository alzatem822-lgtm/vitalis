import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './layout/header.component';
import { FooterComponent } from './layout/footer.component';
import { CookieBannerComponent } from './layout/cookie-banner.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent, CookieBannerComponent],
  template: `
    <a class="skip-link" href="#main-content">Skip to content</a>
    <v-header />
    <main id="main-content" tabindex="-1"><router-outlet /></main>
    <v-footer />
    <v-cookie-banner />
  `,
})
export class App {}
