import { Injectable, signal } from '@angular/core';
import { LoginInput, RegisterInput, User } from '../models';
import { readList, writeList } from './storage';

interface StoredUser extends User {
  salt: string;
  digest: string;
}

const USERS_KEY = 'vitalis.users.v1';
const SESSION_KEY = 'vitalis.session.v1';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null>(this.restoreSession());

  async register(input: RegisterInput): Promise<void> {
    const fullName = input.fullName.trim();
    const email = input.email.trim().toLowerCase();
    if (fullName.length < 2 || !email || input.password.length < 8) {
      throw new Error('Check the required registration fields.');
    }
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const digest = await derivePasswordDigest(input.password, salt);
    const users = readList<StoredUser>(USERS_KEY);
    if (users.some((user) => user.email === email)) {
      throw new Error('This email is already registered.');
    }
    const account: StoredUser = { id: crypto.randomUUID(), fullName, email, salt, digest };
    writeList(USERS_KEY, [...users, account]);
    this.startSession(account);
  }

  async login(input: LoginInput): Promise<void> {
    const email = input.email.trim().toLowerCase();
    const account = readList<StoredUser>(USERS_KEY).find((user) => user.email === email);
    if (!account || (await derivePasswordDigest(input.password, account.salt)) !== account.digest) {
      throw new Error('The email or password is incorrect.');
    }
    this.startSession(account);
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }

  private startSession(account: User): void {
    localStorage.setItem(SESSION_KEY, account.id);
    const { id, fullName, email } = account;
    this.currentUser.set({ id, fullName, email });
  }

  // Keep the session after reload without exposing password data to components.
  private restoreSession(): User | null {
    const savedId = localStorage.getItem(SESSION_KEY);
    const account = readList<StoredUser>(USERS_KEY).find((user) => user.id === savedId);
    if (!account) return null;
    const { id, fullName, email } = account;
    return { id, fullName, email };
  }
}

// Keep the previous digest format so existing demo accounts still work.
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
