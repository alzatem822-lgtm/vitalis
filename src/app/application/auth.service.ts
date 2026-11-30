import { inject, Injectable, signal } from '@angular/core';
import { LoginInput, RegisterInput, User } from '../domain/models';
import { hasStringFields } from '../domain/record-validation';
import { SecurityPort, StoragePort } from './ports';

interface StoredUser extends User {
  salt: string;
  digest: string;
}
const USERS_STORAGE_KEY = 'vitalis.users.v1';
const SESSION_STORAGE_KEY = 'vitalis.session.v1';
function isStoredUser(value: unknown): value is StoredUser {
  return hasStringFields(value, ['id', 'fullName', 'email', 'salt', 'digest']);
}

function publicUser({ id, fullName, email }: StoredUser): User {
  return { id, fullName, email };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(StoragePort);
  private readonly security = inject(SecurityPort);
  private readonly user = signal<User | null>(this.restore());
  readonly currentUser = this.user.asReadonly();

  async register(input: RegisterInput): Promise<User> {
    const email = input.email.trim().toLowerCase();
    const fullName = input.fullName.trim();
    if (fullName.length < 2 || !email || input.password.length < 8) {
      throw new Error('Check the required registration fields.');
    }
    const salt = this.security.createSalt();
    const digest = await this.security.passwordDigest(input.password, salt);
    return this.storage.runExclusive(USERS_STORAGE_KEY, () => {
      const users = this.storage.readList(USERS_STORAGE_KEY, isStoredUser);
      if (users.some((user) => user.email === email))
        throw new Error('This email is already registered.');
      const account = { id: this.security.createId(), fullName, email, salt, digest };
      this.storage.writeList(USERS_STORAGE_KEY, [...users, account]);
      return this.startSession(account);
    });
  }

  async login(input: LoginInput): Promise<User> {
    const account = this.storage
      .readList(USERS_STORAGE_KEY, isStoredUser)
      .find((user) => user.email === input.email.trim().toLowerCase());
    if (
      !account ||
      (await this.security.passwordDigest(input.password, account.salt)) !== account.digest
    ) {
      throw new Error('The email or password is incorrect.');
    }
    return this.startSession(account);
  }

  logout(): void {
    try {
      this.storage.remove(SESSION_STORAGE_KEY);
    } finally {
      this.user.set(null);
    }
  }

  isAuthenticated(): boolean {
    return this.user() !== null;
  }

  private startSession(account: StoredUser): User {
    this.storage.writeText(SESSION_STORAGE_KEY, account.id);
    const user = publicUser(account);
    this.user.set(user);
    return user;
  }

  // Reuse the saved session only when its account still exists.
  private restore(): User | null {
    const id = this.storage.readText(SESSION_STORAGE_KEY);
    const account = id
      ? this.storage.readList(USERS_STORAGE_KEY, isStoredUser).find((user) => user.id === id)
      : undefined;
    return account ? publicUser(account) : null;
  }
}
