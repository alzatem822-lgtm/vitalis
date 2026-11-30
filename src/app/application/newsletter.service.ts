import { inject, Injectable } from '@angular/core';
import { StoragePort } from './ports';

@Injectable({ providedIn: 'root' })
export class NewsletterService {
  private readonly storage = inject(StoragePort);

  // This demo saves the address locally and sends no email.
  subscribe(email: string): void {
    const key = 'vitalis.newsletter.v1';
    const emails = this.storage.readList(
      key,
      (value): value is string => typeof value === 'string',
    );
    const normalizedEmail = email.trim().toLowerCase();
    if (!emails.includes(normalizedEmail))
      this.storage.writeList(key, [...emails, normalizedEmail]);
  }
}
