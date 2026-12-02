# Study guide

Start with the page in the browser, open its HTML, find the event handler in its TypeScript file, then follow the injected service. All source paths below start at `src/app/`.

## Read these files first

1. `app.ts`: shared header, router outlet, footer and cookie banner.
2. `app.routes.ts`: each URL loads one component; account and booking use `authGuard`.
3. `models.ts`: interfaces connect doctors, clinics, accounts, appointments and favorites.
4. `pages/register.component.html` and `.ts`: controls, validators, field errors and submit.
5. `services/auth.service.ts`: create an account, verify credentials, restore a session and sign out.
6. `pages/contact.component.ts` and the cookie/location services: consent, remembered clinic and nearest clinic.
7. `pages/favorite-list.component.ts` and `services/favorites.service.ts`: dragging and buttons use the same move operation.
8. `pages/new-appointment.component.ts`, `services/appointments.service.ts` and `pages/account.component.ts`: review, save, list and cancel bookings.

## Explain the flows

### Register and sign in

The HTML uses `[formGroup]`, `formControlName` and `(ngSubmit)`. `FormBuilder` creates the controls. Built-in validators check required values, email format and password length; `auth-form.ts` checks the name and matching confirmation. Invalid controls have messages, and invalid forms disable submission.

The component calls `AuthService`. Registration normalizes email, checks duplicates and stores the account. Login looks up that account and compares the password digest. The `currentUser` signal is the visible session; local storage lets it survive reload. Logout removes the saved session. Password functions at the bottom of the service retain the previous saved-account format; pages never handle stored digests.

`auth.guard.ts` redirects signed-out visitors to login and keeps the intended destination. The destination helper allows only account or booking URLs.

### Cookies and location

`CookieService.set/get/delete` contain the browser operations. The banner saves acceptance or rejection. Accepting permits the preferred clinic cookie; resetting deletes both cookies. Contact reads the remembered clinic and keeps manual selection available.

`GeolocationService.getPosition` calls `navigator.geolocation.getCurrentPosition`. It converts permission denial, timeout and unavailable location into useful messages. Contact awaits the result and shows the nearest clinic. `distanceKm` estimates straight-line distance. The request counter in Contact prevents a late result from overwriting a newer manual choice.

### Favorites and dragging

Angular CDK supplies the dragged item's previous and current indices. `drop` converts them to an offset and calls `move`. Mobile move buttons call the same method.

The service removes the doctor from its old array position, inserts it into the new one and saves order values. Every record contains `userId`, so saving one patient's order keeps other accounts intact. The success message and CDK preview give feedback.

### Booking

The component reads its reactive form directly. `clinicOptions()` returns compatible clinics; `times()` asks the service for future, unbooked times. Changing the doctor resets the incompatible clinic and time.

Review displays the selection without saving. Confirm calls `book`, which checks session, clinic, future date and slot conflicts before writing. The confirmed signal switches the page to success. The account page shows the current patient's history. Cancel checks ownership and changes status, reopening the slot.

## Small changes to rehearse

| Requested change                  | Edit                                                                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Increase minimum password length  | `Validators.minLength` in `pages/register.component.ts`, `minlength` and help text in its HTML, and the check in `services/auth.service.ts`. |
| Add a booking time                | `APPOINTMENT_TIMES` in `services/appointments.service.ts`; reserve it on a future date.                                                      |
| Add a doctor                      | `DOCTORS` in `services/catalog.service.ts`; use existing specialty and clinic IDs.                                                           |
| Change remembered-clinic lifetime | Days passed by `CookieService.rememberClinic`.                                                                                               |
| Change location timeout           | Options for `getCurrentPosition` in `services/geolocation.service.ts`.                                                                       |
| Change favorite feedback          | Success strings in `pages/favorite-list.component.ts`.                                                                                       |
| Change colors or form spacing     | `styles/_theme.scss` or `styles/_forms-and-account.scss`.                                                                                    |

## Concepts for questions

- **Binding:** `{{ value() }}` displays data; `[disabled]` sets a property; `(click)` handles an event; reactive forms connect controls to inputs.
- **Dependency injection:** `@Injectable({ providedIn: 'root' })` provides shared logic; `inject(AuthService)` obtains it.
- **Signals:** `signal` stores changing state; `computed` derives a value, such as visible favorites.
- **Guard:** checks access before navigation and can return a router URL tree for a redirect.
- **Lazy loading:** `loadComponent` imports a page when its route is visited.
- **Lifecycle:** Angular creates components and updates templates as state changes. Constructors prepare initial values; lifecycle hooks run work at defined stages when needed.
- **Observable:** a stream of values over time. Reactive forms expose `valueChanges`; this version reads current controls directly and needs no subscription.
- **Responsive layout:** flexible grids, image widths and SCSS breakpoints adapt the components.

## Manual verification

1. Run `npm run build` and `npm start`.
2. Open the four public menu routes and an invalid URL; check active links and 404.
3. Enter invalid registration data and mismatched passwords, then create a fictional account.
4. Sign out, open `/account`, try a wrong password, sign in correctly and reload.
5. Accept cookies, select a clinic in Contact, reload, reset preferences and decline.
6. Request location with permission granted or a simulated location; also try denial and manual selection.
7. Add two favorite doctors, drag one, reload, use move buttons and remove a favorite.
8. Book a future slot, review, confirm, reload history and cancel. A second account must not see the first account's history or favorites.
9. Check 360, 768 and 1280 px, including mobile menu, forms and drag alternatives. Inspect the browser console.

The presentation is individual. Each person should finish the walkthrough and one small modification without help.
