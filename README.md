# Vitalis

An Angular frontend for a fictional clinic network in Bogotá, built by **Mariana** and **Santiago Castro Marlés (Kallst)**. This local edition uses direct Angular services to make the project easier to explain and modify.

## Run

Use Node.js 24 and npm. Open a terminal in this project's folder:

```sh
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). Run `npm run build` for delivery. Angular CLI also supports `ng serve` and `ng build` when available in the terminal. Build output goes to `dist/vitalis/browser`.

## Find the code

```text
src/app/
  pages/         Route components and their HTML
  components/    Reusable cards, icons and map
  layout/        Header, footer and cookie banner
  services/      Account, catalog, bookings, favorites, cookies and location
  styles/        Shared SCSS and design variables
  models.ts      Typed records
  auth.guard.ts  Protects account and booking routes
  app.routes.ts  URLs and lazy-loaded components
  app.config.ts  Angular and router configuration
  app.ts         Shared shell and router outlet
```

The normal flow is **HTML event → component method → service → browser storage**. Services use `providedIn: 'root'` and are injected directly. Signals update visible state. There are no ports, adapters, custom provider mappings, test files or test commands. The booking form reads its controls directly.

## Rubric mapping

Source paths below are relative to `src/app`.

| Requirement                            | Where it is implemented                                                                       | What to show                                                                                                                                 |
| -------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Mockup fidelity                        | `pages/home.component.html`, `styles/`, `docs/mockups` at repository root                     | Compare header, hero, specialties, team, clinic map and footer.                                                                              |
| Four menu routes, active links and 404 | `app.routes.ts`, `layout/header.component.*`, `pages/not-found.component.*`                   | Open Specialties, About us, Doctors and Contact; inspect an invalid URL.                                                                     |
| Reactive registration                  | `pages/register.component.*`, `pages/auth-form.ts`, `services/auth.service.ts`                | Required fields, valid email, eight-character password, matching confirmation, individual errors, disabled invalid submit and saved account. |
| Login and session                      | `pages/login.component.*`, `services/auth.service.ts`, `auth.guard.ts`                        | Incorrect credentials, correct login, reload, sign out and guarded account URL.                                                              |
| Frontend practices                     | All source files                                                                              | Typed interfaces, direct services, clear names, reusable components, lazy routes, shared style variables and accessible HTML.                |
| Cookies                                | `services/cookie.service.ts`, `layout/cookie-banner.component.*`, `pages/contact.component.*` | Accept, choose a clinic, reload to read it, then reset to delete the preference.                                                             |
| Geolocation                            | `services/geolocation.service.ts`, `pages/contact.component.*`                                | Request location, show the nearest clinic and distance, or show a helpful error with manual selection.                                       |
| Responsive                             | `styles/`, `layout/header.component.*`                                                        | Check 360, 768 and 1280 px; open the mobile menu and use forms without horizontal scroll.                                                    |
| Useful drag and drop                   | `pages/favorite-list.component.*`, `services/favorites.service.ts`                            | Add doctors, drag to reorder, reload and use Move up/down on mobile.                                                                         |

Booking review, confirmation, history and cancellation remain as the project's extra feature. Existing account formats, storage keys, doctor IDs and cookie names are retained.

## Prepare the individual demonstration

Read the short [study guide](docs/study-guide.md), which follows the visible flows and includes small changes to rehearse. Both students should explain any view.

There is no unit-test setup in this local edition. Verify it by building and following the manual walkthrough in the guide.

## Design evidence

- [Low-fidelity wireframe](docs/mockups/low-fidelity.png)
- [Medium-fidelity mockup](docs/mockups/medium-fidelity.png)
- [Interactive high-fidelity prototype](docs/mockups/high-fidelity-prototype.html)
- [Desktop](docs/mockups/desktop.png) and [mobile](docs/mockups/mobile.png) references
- [Image credits](docs/image-credits.md)

Attach the unchanged original Spanish mockups to the class submission as well. The reference screenshots show the visual design; they are not evidence of a new verification run.

## Git and local scope

The shared repository is [alzatem822-lgtm/vitalis](https://github.com/alzatem822-lgtm/vitalis). Preserve both contributors' commits. For shared work, use `feature/*` and `fix/*` into `develop`, then a verified `release/*` into `main` and back into `develop`. Use short English commits such as `refactor: simplify account service`.

This simplification changes this local copy only. It does not publish, tag or merge a new GitHub version.

## Demo data

Use fictional details. Accounts, sessions, bookings, favorites and newsletter addresses stay in the current browser. Password digests retain the previous format so saved demo accounts still work. The guard controls frontend navigation; the demo has no backend. The newsletter sends no email. Geolocation and browser cryptography need localhost or HTTPS. Clinic distance is a straight-line estimate.
