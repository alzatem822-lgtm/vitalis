# Vitalis

Vitalis is an English-language Angular demo for a fictional clinic network in Manizales and Caldas. Visitors can find a specialist, choose a clinic, book an appointment and save favorite doctors.

## Team

- Mariana
- Santiago Castro Marlés (Kallst)

## Run locally

Use Node.js 24 (verified with 24.19.0), npm 11 (11.17.0), Angular 21.2.26 and Angular CLI 21.2.31. From the folder containing this README:

```sh
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). To compile for production, run `npm run build`. The static files are written to `dist/vitalis/browser`. Configure the hosting server to serve `index.html` for Angular routes.

## Where the code lives

Angular starts in `src/main.ts`. Routes and shared styles are in `src/routes.ts` and `src/styles.css`. HTML templates sit beside the components that use them.

- `src/pages/` holds the home page, specialties, About and doctors.
- `src/layout/` holds the header, footer and app layout.
- `src/clinics/` holds Contact and the clinic map.
- `src/account/` holds registration, sign-in, bookings and the account.
- `src/shared/` holds the catalog and shared services.

`images/` holds local media.

| Requirement | Where to find it | How to try it |
| --- | --- | --- |
| Match the mockup | `/home`, `pages/home.html`, `styles.css` | Compare the hero, departments, team, clinics and footer with the original. |
| Four menus and routing | `routes.ts`, `layout/layout.ts`, `pages/public-pages.ts` | Open Specialties, About us, Doctors and Contact. Check the active link and visit a made-up URL. |
| Registration | `/auth/register`, `account/auth.ts` | Try invalid email, short password and a mismatch, then create a fictional account. |
| Login and session | `/auth/login`, `account/auth.ts`, `shared/store.ts`, `routes.ts` | Open `/account` signed out. Try an incorrect password, sign in, reload, then sign out. |
| Frontend practices | `src/` | Find typed models, Angular services, reusable components, lazy-loaded private screens, shared CSS variables and accessible labels. |
| Cookies | `Cookies` in `shared/store.ts`, Contact and footer | Accept, choose a clinic, reload, then reset cookie preferences. Decline and choose again to test the temporary selection. |
| Geolocation | `/home`, `/contact`, `ClinicLocation` in `shared/store.ts` | Use **Use my location**, grant or deny permission, then select a demo clinic to open its map marker. |
| Responsive layout | `styles.css`, `layout/header.html` | Check the site at 360, 768 and 1280 pixels and open the mobile menu. |
| Drag and drop | `/account`, `account/account.ts` | Add two favorite doctors. Drag one, then use the arrow buttons. Reload to confirm the order persists. |
| Appointments | `/appointments/new`, `/account`, `account/account.ts` | Book from a doctor card, review the details, confirm, then cancel through My account. |

## Git history

The local `simplified` branch starts from the original Vitalis history, including Mariana and Santiago’s commits.

## Image credits

Portraits are stock images used to illustrate fictional profiles. The schematic map was created for the project.

| Asset         | Source                                                  |
| ------------- | ------------------------------------------------------- |
| Hero and Noah | [Pexels 5452293](https://www.pexels.com/photo/5452293/) |
| Medical team  | [Pexels 6129507](https://www.pexels.com/photo/6129507/) |
| Elina         | [Pexels 5215024](https://www.pexels.com/photo/5215024/) |
| Adam          | [Pexels 5452268](https://www.pexels.com/photo/5452268/) |
| Mia           | [Pexels 4173251](https://www.pexels.com/photo/4173251/) |
| Olivia        | [Pexels 8376277](https://www.pexels.com/photo/8376277/) |
| Liam          | [Pexels 5327656](https://www.pexels.com/photo/5327656/) |

## Individual demo

1. Open each public menu. On Specialties, choose Cardiology, then book from a doctor card while signed out.
2. Create a fictional account. Check that the doctor carries through to the booking form, pick a clinic and a future time, and confirm.
3. Open My account. Reload to check persistence. Add two favorites, drag them, use the move buttons and cancel the booking.
4. Test location permission on Home or Contact, then try manual demo-clinic selection on Contact. Accept cookies, save a clinic, reload, then reset preferences from the footer.
5. Narrow the browser to 360 pixels and open the mobile menu. Sign out and verify that My account requires sign-in.

## Demo limits

Use fictional data. Accounts, bookings, favorites and the newsletter demo are stored in the current browser. Passwords use salted PBKDF2 hashes. Geolocation and password hashing need localhost or HTTPS. The clinic coordinates were selected once and stored in the catalog. Both maps use the same fictional locations and OpenStreetMap as the base map. Optional geolocation calculates straight-line distances in the browser. The selected Vitalis clinic is used for demo bookings. This project demonstrates frontend authentication. Production authorization, shared bookings and email delivery would need a server.
