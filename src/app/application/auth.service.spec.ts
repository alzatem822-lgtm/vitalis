import { browserProviders } from '../infrastructure/browser.providers';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

const USERS = 'vitalis.users.v1';
const SESSION = 'vitalis.session.v1';
const registration = {
  fullName: 'Demo Patient',
  email: 'patient@example.test',
  password: 'demo-password',
};

describe('Local account authentication', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: browserProviders });
  });

  afterEach(() => vi.restoreAllMocks());

  it('registers a normalized account and restores its session after a reload', async () => {
    const auth = TestBed.runInInjectionContext(() => new AuthService());
    const user = await auth.register({
      ...registration,
      fullName: '  Demo Patient  ',
      email: '  PATIENT@EXAMPLE.TEST  ',
    });

    expect(user).toEqual({
      id: expect.any(String),
      fullName: 'Demo Patient',
      email: 'patient@example.test',
    });
    expect(auth.currentUser()).toEqual(user);
    expect(localStorage.getItem(SESSION)).toBe(user.id);
    // A new service instance reads persisted state, just as a page reload does.
    expect(TestBed.runInInjectionContext(() => new AuthService()).currentUser()).toEqual(user);
    expect(localStorage.getItem(USERS)).not.toContain(registration.password);
  });

  it('rejects duplicate email addresses without replacing the original account', async () => {
    const auth = TestBed.runInInjectionContext(() => new AuthService());
    await auth.register(registration);
    auth.logout();
    const savedAccounts = localStorage.getItem(USERS);

    await expect(auth.register({ ...registration, email: 'PATIENT@EXAMPLE.TEST' })).rejects.toThrow(
      'already registered',
    );

    expect(localStorage.getItem(USERS)).toBe(savedAccounts);
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('rejects incorrect credentials and allows a later valid sign-in', async () => {
    const auth = TestBed.runInInjectionContext(() => new AuthService());
    const user = await auth.register(registration);
    auth.logout();

    await expect(auth.login({ ...registration, password: 'wrong-password' })).rejects.toThrow(
      'email or password is incorrect',
    );
    await expect(auth.login({ ...registration, email: 'unknown@example.test' })).rejects.toThrow(
      'email or password is incorrect',
    );
    expect(auth.currentUser()).toBeNull();
    expect(localStorage.getItem(SESSION)).toBeNull();

    await expect(
      auth.login({ email: '  PATIENT@EXAMPLE.TEST  ', password: registration.password }),
    ).resolves.toEqual(user);
  });

  it('clears the session on sign-out and keeps the registered account available', async () => {
    const auth = TestBed.runInInjectionContext(() => new AuthService());
    await auth.register(registration);

    auth.logout();

    expect(auth.currentUser()).toBeNull();
    expect(localStorage.getItem(SESSION)).toBeNull();
    expect(TestBed.runInInjectionContext(() => new AuthService()).isAuthenticated()).toBe(false);
    await expect(auth.login(registration)).resolves.toMatchObject({
      email: registration.email,
    });
  });

  it('ignores damaged account data and sessions that reference missing users', () => {
    localStorage.setItem(USERS, '{invalid json');
    localStorage.setItem(SESSION, 'missing-user');
    expect(TestBed.runInInjectionContext(() => new AuthService()).currentUser()).toBeNull();

    localStorage.setItem(USERS, JSON.stringify([{ id: 'missing-user' }]));
    expect(TestBed.runInInjectionContext(() => new AuthService()).currentUser()).toBeNull();
  });

  it('does not authenticate when the browser refuses to persist a session', async () => {
    const auth = TestBed.runInInjectionContext(() => new AuthService());
    await auth.register(registration);
    auth.logout();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError');
    });

    await expect(auth.login(registration)).rejects.toThrow();
    expect(auth.currentUser()).toBeNull();
  });
});
