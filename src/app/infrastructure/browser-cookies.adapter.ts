import { Injectable } from '@angular/core';
import { CookiePort } from '../application/ports';

// This adapter owns cookie encoding, expiration and browser flags.
@Injectable()
export class BrowserCookiesAdapter implements CookiePort {
  set(name: string, value: string, days: number): void {
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Max-Age=${days * 86400}; Path=/; SameSite=Lax${secure}`;
  }

  get(name: string): string | null {
    const prefix = encodeURIComponent(name) + '=';
    const entry = document.cookie
      .split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(prefix));
    try {
      return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
    } catch {
      return null;
    }
  }

  delete(name: string): void {
    this.set(name, '', 0);
  }
}
