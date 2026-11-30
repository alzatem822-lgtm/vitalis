# Project architecture

Start here when looking for a file. The project uses four layers and small ports around external data and browser APIs. Existing routes, saved data formats and user-facing behavior are preserved.

```text
src/app/
  domain/           Business data and pure rules
  application/      Operations, reactive state and required ports
  infrastructure/   Browser adapters and demo catalog
  presentation/     Angular pages, reusable components and styles
  app.config.ts     Selects adapters and configures Angular
  app.routes.ts     Maps URLs to pages
  app.ts            Root page shell
```

## Layer responsibilities

| Layer            | What belongs here                                                          | Main files                                                                                                                                          |
| ---------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain`         | Models and rules that do not need Angular or a browser.                    | `models.ts`, `appointment-rules.ts`, `location-rules.ts`                                                                                            |
| `application`    | Register, sign in, book, cancel, reorder favorites and manage preferences. | `auth.service.ts`, `appointments.service.ts`, `favorites.service.ts`, `ports.ts`                                                                    |
| `infrastructure` | Implementations that read or write outside the application.                | `browser-storage.adapter.ts`, `browser-security.adapter.ts`, `browser-cookies.adapter.ts`, `browser-location.adapter.ts`, `demo-catalog.adapter.ts` |
| `presentation`   | HTML, form feedback, route access, clicks, dragging and CSS.               | `pages/`, `components/`, `layout/`, `styles/`                                                                                                       |

Application services retain Angular dependency injection and signals for concise reactive state. They do not import components, Angular CDK or browser adapters. Domain rules are plain TypeScript. The port signatures do not depend on Angular. This is a lightweight hexagonal organization for an Angular demo, with no separate class for every individual operation.

## Dependency direction

```text
presentation -> application -> domain
infrastructure -> application ports and domain types
app.config.ts -> infrastructure providers
```

The presentation calls application services. A service asks a port for storage, password hashing, cookies, coordinates or catalog data. The selected adapter performs the external work. Application services never construct an adapter or call `localStorage`, `document.cookie`, `navigator.geolocation` or `crypto` themselves.

`infrastructure/browser.providers.ts` pairs each port with its browser implementation. `app.config.ts` installs that list. A test can replace a port with memory data without changing the application operation. See `application/appointments.ports.spec.ts` for a booking and cancellation that use no browser adapters.

## Where to make a change

| Change                                        | Open first                                                          |
| --------------------------------------------- | ------------------------------------------------------------------- |
| Required registration fields and messages     | `presentation/pages/auth/register.component.ts` and `.html`         |
| Password confirmation validator               | `presentation/pages/auth/auth-form.ts`                              |
| Account/session behavior                      | `application/auth.service.ts`                                       |
| Password algorithm or random IDs              | `infrastructure/browser-security.adapter.ts`                        |
| Booking times, date checks and slot conflicts | `domain/appointment-rules.ts`                                       |
| Book/cancel ownership and persistence flow    | `application/appointments.service.ts`                               |
| Favorite ordering rules                       | `application/favorites.service.ts`                                  |
| Drag handle and move buttons                  | `presentation/pages/account/favorite-list.component.html` and `.ts` |
| Cookie consent and remembered clinic          | `application/cookie.service.ts`                                     |
| Cookie flags and expiration encoding          | `infrastructure/browser-cookies.adapter.ts`                         |
| Location timeout and browser error messages   | `infrastructure/browser-location.adapter.ts`                        |
| Distance and nearest-clinic calculation       | `domain/location-rules.ts`                                          |
| Doctor/specialty/clinic demo data             | `infrastructure/demo-catalog.adapter.ts`                            |
| Route URLs and guarded pages                  | `app.routes.ts` and `presentation/pages/auth/auth.guard.ts`         |
| Colors, fonts and reusable controls           | `presentation/styles/_theme.scss`                                   |
| Header, footer and navigation                 | `presentation/layout/` and `styles/_layout.scss`                    |
| Public page layout                            | `presentation/styles/_public-pages.scss`                            |
| Forms, account and favorites layout           | `presentation/styles/_forms-and-account.scss`                       |

All paths in this table are relative to `src/app`. Each page or layout component keeps its HTML next to its TypeScript. Only very small templates remain inline. Tests sit next to the behavior they verify; `.spec.ts` files do not add another runtime layer.

## Naming and comments

- Component files use `.component.ts` and `.component.html`; services use `.service.ts`; browser implementations use `.adapter.ts`.
- CSS names explain purpose: `page-container`, `form-field`, `content-card`, `navigation-links`, `favorite-doctor-card` and `cancellation-confirmation`.
- State classes use `is-`: `is-open`, `is-active`, `is-selected` and `is-cancelled`.
- Form IDs include their context: `registration-email`, `login-password`, `appointment-date` and `favorite-doctor-select`. Labels and ARIA references use those exact IDs.
- Theme variables name their role, such as `--primary-color`, `--muted-text-color`, `--border-color` and `--heading-font`.
- Short English `//` comments explain intent at non-obvious rules and boundaries. They do not repeat every statement.

Catalog IDs and existing `vitalis.*.v1` storage keys are unchanged. The visual ID cleanup does not rename saved patients, doctors, clinics, appointments or cookies.

## Verification

Run `npm test -- --watch=false` and `npm run build`. Existing regression tests cover all prior account, booking, favorites and clinic behavior. The additional memory-port test verifies the dependency boundary.

The user-facing application and its documentation stay in English. The original mockups remain design references; their standalone HTML is not a second application implementation.

References: [Ports and adapters](https://alistair.cockburn.us/hexagonal-architecture) and [Angular dependency providers](https://angular.dev/guide/di/defining-dependency-providers).
