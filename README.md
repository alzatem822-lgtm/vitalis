# Vitalis

Vitalis is an English-language Angular frontend for a fictional clinic network in Bogotá. Visitors can find a specialist or clinic, create a local demo account, book an appointment and manage their bookings and favorite doctors.

## Team

- Mariana
- Second team member: add the full name before submission.

Use each contributor's own Git identity for their actual contributions. The academic rubric evaluates each team member's commits and individual demonstration.

## Requirements

This project was developed with Node.js **24.19.0**, npm **11.17.0**, Angular **21.2.26** and Angular CLI **21.2.31**. The dependency lockfile specifies the full resolved tree.

## Installation and running locally

Open the `vitalis` folder in Visual Studio Code. From its integrated terminal:

```sh
npm ci
npm start
```

Visit [http://localhost:4200](http://localhost:4200). In VS Code, use **Terminal → Run Task → npm: start** to launch the same server. **Run and Debug** also includes a browser launch configuration.

## Production build and tests

```sh
npm run build
npm test -- --watch=false
```

The production files are written to `dist/vitalis/browser`. A static server should serve `index.html` for application routes.

## Features

- Home carousel, specialty directory, clinic information, doctor directory and a 404 page.
- Reactive registration and sign-in forms, a local session, sign-out and protected routes.
- Appointment booking with a review step, slot availability, history and cancellation.
- Favorite doctors with drag-and-drop ordering and move buttons.
- Optional clinic preference cookie, cookie reset and nearest-clinic suggestions.
- Responsive navigation and layouts for phone, tablet and desktop.

## Requirement mapping

See [Rubric requirements](docs/requirements.md), [Acceptance checklist](docs/test-checklist.md) and the [Demo script](docs/demo-script.md).

## Mockups

- [Low-fidelity wireframe in English](docs/mockups/low-fidelity.png)
- [Medium-fidelity layout in English](docs/mockups/medium-fidelity.png)
- [Navigable high-fidelity prototype in English](docs/mockups/high-fidelity-prototype.html)
- [Desktop screenshot](docs/mockups/desktop.png) and [mobile screenshot](docs/mockups/mobile.png)

The original Spanish PNG and HTML are included separately in the sibling `vitalis-originals` folder. Photo sources are in [Image credits](docs/image-credits.md).

## Git workflow

The local repository uses `main`. For team collaboration, use a shared `develop` branch and short-lived `feature/*` or `fix/*` branches. Open PRs against `develop`, review changes and retain individual authorship when merging. The project is ready for a team-owned remote once its owner and visibility are chosen.

## Demo limitations

The doctors, appointments, locations and patient story are fictional. Credentials are represented by salted PBKDF2 hashes in local storage. The application stores sessions, bookings, favorites and newsletter sign-ups in the current browser. The route guard demonstrates frontend navigation control. Real patient data would require a backend with server-side authentication and authorization. The newsletter sends no email. Geolocation and browser cryptography require localhost or HTTPS. The built-in clinic map is illustrative. The Open map links show the demo coordinates in a map service.
