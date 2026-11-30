# Vitalis

Vitalis is an English-language Angular frontend for a fictional clinic network in Bogotá. Visitors can find a specialist or clinic, create a local demo account, book an appointment and manage their bookings and favorite doctors.

## Team

- Mariana
- Santiago Castro Marlés ([Kallst](https://github.com/Kallst))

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

Start with the [Architecture guide](docs/architecture.md) to find files by layer and responsibility.

See [Rubric requirements](docs/requirements.md), [Acceptance checklist](docs/test-checklist.md) and the [Demo script](docs/demo-script.md).

For code changes and the individual demonstration, use the [Authentication guide](docs/authentication.md), [Appointment guide](docs/appointments.md), [Favorites guide](docs/favorites.md) and [Study guide](docs/study-guide.md). Release acceptance and remaining human delivery steps are listed in [Delivery](docs/delivery.md).

## Mockups

- [Low-fidelity wireframe in English](docs/mockups/low-fidelity.png)
- [Medium-fidelity layout in English](docs/mockups/medium-fidelity.png)
- [Navigable high-fidelity prototype in English](docs/mockups/high-fidelity-prototype.html)
- [Desktop screenshot](docs/mockups/desktop.png) and [mobile screenshot](docs/mockups/mobile.png)

The original Spanish PNG and HTML are distributed separately from the English-language source as `vitalis-originals` in the submission package. Attach those originals when submitting so the design can be compared. Photo sources are in [Image credits](docs/image-credits.md).

## Git workflow

The shared repository is [alzatem822-lgtm/vitalis](https://github.com/alzatem822-lgtm/vitalis). Use `develop` as the integration branch and `main` for verified releases.

- Create each `feature/*` from the latest `develop` and open a PR back to `develop`.
- Fix a development bug in `fix/*` based on `develop`; fix an unmerged feature in that feature branch.
- Cut `release/<version>` from verified `develop`. Release fixes branch from and return to that release.
- Merge the verified release into `main`, create its version tag, then merge the release back into `develop`.
- A published-version `hotfix/*` starts from `main` and returns to both `main` and `develop`.

The other team member can review each PR after validated integration when the team explicitly agrees to do so. Review approval is recorded only when actually given. Use merge commits to preserve individual commits and authorship. Write short English commit messages such as `feat(auth): validate registration fields`, `fix(auth): restore the saved session` or `docs: explain authentication flow`. Do not rewrite published history.

## Demo limitations

The doctors, appointments, locations and patient story are fictional. Credentials are represented by salted PBKDF2 hashes in local storage. The application stores sessions, bookings, favorites and newsletter sign-ups in the current browser. The route guard demonstrates frontend navigation control. Real patient data would require a backend with server-side authentication and authorization. The newsletter sends no email. Geolocation and browser cryptography require localhost or HTTPS. The built-in clinic map is illustrative. The Open map links show the demo coordinates in a map service.
