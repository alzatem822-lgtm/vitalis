# Rubric requirements

| Criterion | Weight | Where to find it | How to demonstrate |
| --- | ---: | --- | --- |
| Mockup fidelity | 10% | `/home`, `features/public/home.html`, `docs/mockups` | Compare the header, hero, specialties, about, doctors, map, testimonial and footer with the original wireframe. |
| Angular structure and navigation | 15% | `app.routes.ts`, `layout/header.ts`, `layout/footer.ts` | Follow the four public menu links and check the active item. Visit an invalid URL for the 404. |
| Registration | 10% | `/auth/register`, `features/auth/register.ts`, `auth-form.ts` | Enter an invalid email, short password and mismatched confirmation. Create a fictional account after correcting the errors. |
| Sign-in | 10% | `/auth/login`, `core/auth.service.ts`, `core/auth.guard.ts` | Try an incorrect password, sign in correctly, reload, then sign out and open `/account`. |
| Frontend practices | 15% | `core/`, `shared/`, `features/`, `app.routes.ts` | Identify typed data, services, standalone and reusable components, lazy routes, shared style variables and accessible controls. |
| Cookies | 10% | `/contact`, `layout/cookie-banner.ts`, `core/cookie.service.ts` | Accept, select a clinic, reload, verify that it was remembered, reset and decline. |
| Geolocation | 10% | `/contact`, `core/geolocation.service.ts` | Simulate a location in Bogotá, compare the nearest clinic, test permission denial or timeout, then choose manually. |
| Responsive layout | 10% | `shared/styles/` | Try the home page, menu, forms and account at 360, 768 and 1280 pixels. |
| Drag and drop | 10% | `/account`, `features/account/favorite-list.ts`, `core/favorites.service.ts` | Add two doctors, drag them into a new order, reload, then use the move buttons and remove one. |
