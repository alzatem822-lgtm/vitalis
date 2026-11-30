# Authentication guide

Registration creates a local demo account and signs the visitor in. Sign-in verifies the registered email and password. The session survives a reload; sign-out removes it. A guard redirects signed-out visitors to sign-in before they can open the booking or account routes.

## Files to open first

| File                                                      | Responsibility                                           |
| --------------------------------------------------------- | -------------------------------------------------------- |
| `src/app/presentation/pages/auth/register.component.ts`   | Typed registration controls, validators and submission.  |
| `src/app/presentation/pages/auth/register.component.html` | Labels, individual error messages and submit button.     |
| `src/app/presentation/pages/auth/login.component.ts`      | Sign-in form and credential submission.                  |
| `src/app/presentation/pages/auth/login.component.html`    | Sign-in fields, errors and links.                        |
| `src/app/presentation/pages/auth/auth-form.ts`            | Name validation, matching passwords and readable errors. |
| `src/app/application/auth.service.ts`                     | Accounts, password verification, session and sign-out.   |
| `src/app/presentation/pages/auth/auth.guard.ts`           | Access checks and allowed return destinations.           |
| `src/app/app.routes.ts`                                   | Applies the guard to `/account` and `/appointments/new`. |

## Registration and sign-in

1. Angular's `FormBuilder` creates non-nullable controls. Required values, email format, minimum password length and matching confirmation determine whether the registration form is valid.
2. The template shows errors after a field is touched and disables submission while invalid or busy. The submit method also checks these conditions.
3. `AuthService.register` trims the name, normalizes the email and rejects duplicate addresses. It stores a salted PBKDF2 password digest, not the password itself. The public `User` model contains only the ID, name and email.
4. `AuthService.login` finds the normalized email, derives the supplied password's digest with the stored salt and compares it with the stored digest. Incorrect credentials produce a form-level error.
5. `startSession` persists the user's ID and updates `currentUser`. Components read this signal to show account controls.
6. On reload, the service matches the saved session ID to a stored account. Missing accounts or malformed stored lists leave the visitor signed out.
7. Sign-out removes the saved session and clears the signal. The header then navigates home. Opening a protected route again invokes the guard.

The local demo is browser-specific. The `StoragePort.runExclusive` operation serializes writes where the browser supports Web Locks. This helps prevent simultaneous registrations from overwriting each other. It does not turn local storage into a backend.

## Returning to a booking

1. A visitor opens `/appointments/new?doctorId=elina` without a session.
2. The guard returns a Router URL tree for `/auth/login`, with the complete booking URL in `returnUrl`.
3. The link between sign-in and registration preserves that parameter.
4. After successful authentication, `safeDestination` accepts only `/account` or `/appointments/new`, including their query parameters. Other destinations fall back to `/account`.
5. `navigateByUrl` resumes the booking. The selected doctor remains available to the booking component.

## Common changes during the demonstration

- **Change the minimum password length:** update `Validators.minLength` in `register.component.ts`, `minlength` and the help text in `register.component.html`, and the minimum check in `AuthService.register`. Keep them consistent and update the tests.
- **Change a field error:** edit the relevant message in `register.component.html` or `login.component.html`. Validators remain in TypeScript.
- **Add a registration field:** add a typed form control and its labelled input. If it must persist, update the input/user model and the account creation in the service too.
- **Protect another route:** add `canActivate: [authGuard]` in `app.routes.ts`. If sign-in should resume that destination, explicitly allow it in `safeDestination`.

## Verification

Run `npm test -- --watch=false` and `npm run build`.

The authentication tests cover invalid registration fields, password mismatch, duplicate emails, incorrect credentials, normalized account values, session restoration, logout, damaged storage, failed session persistence and returning to the requested booking. Routing tests exercise a real guard before and after sign-out.

Manual browser check on 30 November 2026: a signed-out booking redirected to sign-in, the registration link preserved the doctor, password mismatch blocked registration, a corrected form created the account and resumed the booking, reload retained the session, logout blocked `/account`, an incorrect password showed an error, and the correct password reopened the account.

Use fictional details. Password hashing and browser guards demonstrate frontend behavior; a real service requires server-side authentication and authorization. Browser cryptography requires localhost or HTTPS.
