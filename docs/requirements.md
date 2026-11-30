# Rubric requirements

| Criterion                        | Weight | Where to find it                                                                                        | How to demonstrate                                                                                                              |
| -------------------------------- | -----: | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Mockup fidelity                  |    10% | `/home`, `presentation/pages/public/home.component.html`, `docs/mockups`                                | Compare the header, hero, specialties, about, doctors, map, testimonial and footer with the original wireframe.                 |
| Angular structure and navigation |    15% | `app.routes.ts`, `presentation/layout/header.component.ts`, `presentation/layout/footer.component.ts`   | Follow the four public menu links and check the active item. Visit an invalid URL for the 404.                                  |
| Registration                     |    10% | `/auth/register`, `presentation/pages/auth/register.component.ts`, `auth-form.ts`                       | Enter an invalid email, short password and mismatched confirmation. Create a fictional account after correcting the errors.     |
| Sign-in                          |    10% | `/auth/login`, `application/auth.service.ts`, `presentation/pages/auth/auth.guard.ts`                   | Try an incorrect password, sign in correctly, reload, then sign out and open `/account`.                                        |
| Frontend practices               |    15% | `application/`, `presentation/components/`, `presentation/pages/`, `app.routes.ts`                      | Identify typed data, services, standalone and reusable components, lazy routes, shared style variables and accessible controls. |
| Cookies                          |    10% | `/contact`, `presentation/layout/cookie-banner.component.ts`, `application/cookie.service.ts`           | Accept, select a clinic, reload, verify that it was remembered, reset and decline.                                              |
| Geolocation                      |    10% | `/contact`, `application/geolocation.service.ts`                                                        | Simulate a location in Bogotá, compare the nearest clinic, test permission denial or timeout, then choose manually.             |
| Responsive layout                |    10% | `presentation/styles/`                                                                                  | Try the home page, menu, forms and account at 360, 768 and 1280 pixels.                                                         |
| Drag and drop                    |    10% | `/account`, `presentation/pages/account/favorite-list.component.ts`, `application/favorites.service.ts` | Add two doctors, drag them into a new order, reload, then use the move buttons and remove one.                                  |

Source paths in the table are relative to `src/app`, except `docs/mockups` at repository root. Registration and sign-in have separate HTML templates. Account history and favorite controls also have separate HTML templates so markup and rules can be modified independently.

## Frontend practice evidence

1. **Services own shared rules:** `application/auth.service.ts`, `appointments.service.ts`, `favorites.service.ts`, `cookie.service.ts` and `geolocation.service.ts`.
2. **Explicit domain types:** `domain/models.ts`; TypeScript and Angular strict template checks are enabled in `tsconfig.json`. Production code does not use `any`.
3. **Reusable components:** shared doctor/specialty cards, clinic map, icons, header and footer.
4. **Lazy route loading:** each route in `app.routes.ts` uses `loadComponent` to load its view.
5. **Shared design variables:** `presentation/styles/_theme.scss` supplies colors, typography and reusable design values.
6. **Accessible controls:** form labels and error descriptions, invalid-state attributes, navigation state, status messages and named favorite move buttons.
7. **Separation of responsibilities:** standalone feature pages handle interaction; services persist data; private-page templates live in their own HTML files.
8. **Clean application output:** production code contains no debug `console.log` statements. No external application state library or backend is needed for the demo.

## Delivery prerequisites

- `npm start` runs Angular's development server and `npm run build` creates the production bundle.
- The shared repository contains commits from Mariana and Santiago's `Kallst` account. Existing commits keep their original authorship.
- Root README records both members, tools, install/run commands and the requirement mapping.
- English design evidence lives in `docs/mockups`; unchanged original Spanish mockups accompany the submission separately.
- Individual preparation is covered by `study-guide.md`, `authentication.md`, `appointments.md`, `favorites.md` and `demo-script.md`.
