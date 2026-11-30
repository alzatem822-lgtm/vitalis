import { inject, Injectable, signal } from '@angular/core';
import { CookiePort } from './ports';

const CONSENT_COOKIE_NAME = 'vitalis-consent';
const CLINIC_COOKIE_NAME = 'vitalis-clinic';

@Injectable({ providedIn: 'root' })
export class CookieService {
  private readonly cookies = inject(CookiePort);
  private readonly consentState = signal(this.get(CONSENT_COOKIE_NAME));
  private readonly clinicState = signal(
    this.consentState() === 'accepted' ? this.get(CLINIC_COOKIE_NAME) : null,
  );
  readonly consent = this.consentState.asReadonly();
  readonly clinic = this.clinicState.asReadonly();

  set(name: string, value: string, days: number): void {
    this.cookies.set(name, value, days);
  }
  get(name: string): string | null {
    return this.cookies.get(name);
  }
  delete(name: string): void {
    this.cookies.delete(name);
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
