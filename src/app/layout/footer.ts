import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CookieService } from '../core/cookie.service';
import { readList } from '../core/storage';
import { Icon } from '../shared/icon';

@Component({
  selector: 'v-footer',
  imports: [RouterLink, ReactiveFormsModule, Icon],
  template: `
    <footer class="footer">
      <div class="container footer-grid">
        <div>
          <a class="brand" routerLink="/home"
            ><span class="brand-mark"><v-icon name="cross" [size]="20" /></span> Vitalis</a
          >
          <p>Find a specialist, choose a clinic and book care that fits your schedule.</p>
        </div>
        <div class="footer-links">
          <h2>Explore</h2>
          <a routerLink="/specialties">Specialties</a>
          <a routerLink="/about">About us</a>
          <a routerLink="/doctors">Doctors</a>
          <a routerLink="/contact">Contact</a>
        </div>
        <div>
          <h2>Newsletter</h2>
          <p>Try signing up for clinic updates in this demo.</p>
          <form class="inline-form" [formGroup]="newsletterForm" (ngSubmit)="subscribe()">
            <label for="newsletter" class="sr-only">Email address</label>
            <input
              id="newsletter"
              type="email"
              autocomplete="email"
              placeholder="Your email address"
              formControlName="email"
            />
            <button type="submit" class="button" [disabled]="email.invalid">Subscribe</button>
          </form>
          <p class="footer-message" role="status">{{ message() }}</p>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© 2026 Vitalis · Academic project</span>
        <button type="button" class="text-button" (click)="cookies.reset()">
          Reset cookie preferences
        </button>
      </div>
    </footer>
  `,
})
export class Footer {
  readonly cookies = inject(CookieService);
  readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  readonly newsletterForm = new FormGroup({ email: this.email });
  readonly message = signal('');

  subscribe(): void {
    if (this.email.invalid) return;
    const key = 'vitalis.newsletter.v1';
    const emails = readList(key, (value): value is string => typeof value === 'string');
    try {
      localStorage.setItem(
        key,
        JSON.stringify([...new Set([...emails, this.email.value.toLowerCase()])]),
      );
      this.message.set('Demo subscription saved on this device.');
      this.email.reset();
    } catch {
      this.message.set('Subscription could not be saved on this device.');
    }
  }
}
