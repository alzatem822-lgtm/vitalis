import { Component, inject } from '@angular/core';
import { CookieService } from '../../application/cookie.service';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'v-cookie-banner',
  imports: [IconComponent],
  templateUrl: './cookie-banner.component.html',
})
export class CookieBannerComponent {
  readonly cookies = inject(CookieService);
}
