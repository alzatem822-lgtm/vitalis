import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header';
import { Footer } from './layout/footer';
import { CookieBanner } from './layout/cookie-banner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, CookieBanner],
  template: `
    <a class="skip-link" href="#main-content">Skip to content</a>
    <v-header />
    <main id="main-content" tabindex="-1"><router-outlet /></main>
    <v-footer />
    <v-cookie-banner />
  `,
})
export class App {}
