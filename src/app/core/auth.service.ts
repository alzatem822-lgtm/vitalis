import { Injectable, signal } from '@angular/core';
import { LoginInput, RegisterInput, User } from './models';
import { fields, locked, readList, readText } from './storage';

interface StoredUser extends User {
  salt: string;
  digest: string;
}
const USERS = 'vitalis.users.v1';
const SESSION = 'vitalis.session.v1';
function isStoredUser(value: unknown): value is StoredUser {
  return fields(value, ['id', 'fullName', 'email', 'salt', 'digest']);
}

function hex(bytes: Uint8Array): string {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function passwordDigest(password: string, salt: string): Promise<string> {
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

function publicUser({ id, fullName, email }: StoredUser): User {
  return { id, fullName, email };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly user = signal<User | null>(this.restore());
  readonly currentUser = this.user.asReadonly();

  async register(input: RegisterInput): Promise<User> {
    const email = input.email.trim().toLowerCase();
    const fullName = input.fullName.trim();
    if (fullName.length < 2 || !email || input.password.length < 8) {
      throw new Error('Check the required registration fields.');
    }
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const digest = await passwordDigest(input.password, salt);
    return locked(USERS, () => {
      const users = readList(USERS, isStoredUser);
      if (users.some((user) => user.email === email))
        throw new Error('This email is already registered.');
      const account = { id: crypto.randomUUID(), fullName, email, salt, digest };
      localStorage.setItem(USERS, JSON.stringify([...users, account]));
      return this.startSession(account);
    });
  }

  async login(input: LoginInput): Promise<User> {
    const account = readList(USERS, isStoredUser).find(
      (user) => user.email === input.email.trim().toLowerCase(),
    );
    if (!account || (await passwordDigest(input.password, account.salt)) !== account.digest) {
      throw new Error('The email or password is incorrect.');
    }
    return this.startSession(account);
  }

  logout(): void {
    try {
      localStorage.removeItem(SESSION);
    } finally {
      this.user.set(null);
    }
  }

  isAuthenticated(): boolean {
    return this.user() !== null;
  }

  private startSession(account: StoredUser): User {
    localStorage.setItem(SESSION, account.id);
    const user = publicUser(account);
    this.user.set(user);
    return user;
  }

  private restore(): User | null {
    const id = readText(SESSION);
    const account = id ? readList(USERS, isStoredUser).find((user) => user.id === id) : undefined;
    return account ? publicUser(account) : null;
  }
}
