import { Injectable } from '@angular/core';
import { SecurityPort } from '../application/ports';

function hex(bytes: Uint8Array): string {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function derivePasswordDigest(password: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error('Sign in is available on localhost or HTTPS.');
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 600_000 },
    key,
    256,
  );
  return hex(new Uint8Array(bits));
}

// The existing password format stays compatible with saved demo accounts.
@Injectable()
export class BrowserSecurityAdapter implements SecurityPort {
  createId(): string {
    return crypto.randomUUID();
  }
  createSalt(): string {
    return hex(crypto.getRandomValues(new Uint8Array(16)));
  }
  passwordDigest(password: string, salt: string): Promise<string> {
    return derivePasswordDigest(password, salt);
  }
}
