import { Injectable, signal } from '@angular/core';

const CONSENT_COOKIE_NAME = 'vitalis-consent';
const CLINIC_COOKIE_NAME = 'vitalis-clinic';

@Injectable({ providedIn: 'root' })
export class CookieService {
  private readonly consentState = signal(this.get(CONSENT_COOKIE_NAME));
  private readonly clinicState = signal(
    this.consentState() === 'accepted' ? this.get(CLINIC_COOKIE_NAME) : null,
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
    this.set(CONSENT_COOKIE_NAME, decision, 180);
    this.consentState.set(decision);
    if (!accepted) {
      this.delete(CLINIC_COOKIE_NAME);
      this.clinicState.set(null);
    }
  }

  // Optional preferences are written only after acceptance.
  rememberClinic(id: string): void {
    if (this.consent() !== 'accepted') return;
    this.set(CLINIC_COOKIE_NAME, id, 90);
    this.clinicState.set(id);
  }

  reset(): void {
    this.delete(CLINIC_COOKIE_NAME);
    this.delete(CONSENT_COOKIE_NAME);
    this.clinicState.set(null);
    this.consentState.set(null);
  }
}
