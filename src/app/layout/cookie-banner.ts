import { Component, inject } from '@angular/core';
import { CookieService } from '../core/cookie.service';
import { Icon } from '../shared/icon';

@Component({
  selector: 'v-cookie-banner',
  imports: [Icon],
  template: `
    @if (!cookies.consent()) {
      <aside class="cookie-banner" aria-label="Cookie preferences">
        <span class="specialty-icon"><v-icon name="shield" [size]="20" /></span>
        <div>
          <strong>Cookie preferences</strong>
          <p>Allow a cookie to remember your preferred clinic on this device.</p>
        </div>
        <div class="actions">
          <button
            type="button"
            class="button button-outline"
            (click)="cookies.chooseConsent(false)"
          >
            Decline
          </button>
          <button type="button" class="button" (click)="cookies.chooseConsent(true)">Accept</button>
        </div>
      </aside>
    }
  `,
})
export class CookieBanner {
  readonly cookies = inject(CookieService);
}
