import { Injectable, signal } from '@angular/core';

const CONSENT = 'vitalis-consent';
const CLINIC = 'vitalis-clinic';

@Injectable({ providedIn: 'root' })
export class CookieService {
  private readonly consentState = signal(this.get(CONSENT));
  private readonly clinicState = signal(
    this.consentState() === 'accepted' ? this.get(CLINIC) : null,
  );
  readonly consent = this.consentState.asReadonly();
  readonly clinic = this.clinicState.asReadonly();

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

  chooseConsent(accepted: boolean): void {
    const decision = accepted ? 'accepted' : 'declined';
    this.set(CONSENT, decision, 180);
    this.consentState.set(decision);
    if (!accepted) {
      this.delete(CLINIC);
      this.clinicState.set(null);
    }
  }

  rememberClinic(id: string): void {
    if (this.consent() !== 'accepted') return;
    this.set(CLINIC, id, 90);
    this.clinicState.set(id);
  }

  reset(): void {
    this.delete(CLINIC);
    this.delete(CONSENT);
    this.clinicState.set(null);
    this.consentState.set(null);
  }
}
