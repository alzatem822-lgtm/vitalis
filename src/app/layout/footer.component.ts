import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CookieService } from '../services/cookie.service';
import { readList, writeList } from '../services/storage';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'v-footer',
  imports: [RouterLink, ReactiveFormsModule, IconComponent],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  readonly cookies = inject(CookieService);
  readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  readonly newsletterForm = new FormGroup({ email: this.email });
  readonly message = signal('');

  subscribe(): void {
    if (this.email.invalid) return;
    try {
      const key = 'vitalis.newsletter.v1';
      const email = this.email.value.trim().toLowerCase();
      const emails = readList<string>(key);
      if (!emails.includes(email)) writeList(key, [...emails, email]);
      this.message.set('Demo subscription saved on this device.');
      this.email.reset();
    } catch {
      this.message.set('Subscription could not be saved on this device.');
    }
  }
}
