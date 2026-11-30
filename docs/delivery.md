# Delivery checklist

## Code completion

Santiago's agreed implementation scope is complete: authentication and protected routes (U1/U2), booking and cancellation (U3), favorite doctor ordering (U4), integration checks (U5) and documentation/release preparation (U6). Existing public work by Mariana is reused and its contracts are checked without replacing her implementation.

The code uses English UI text, identifiers, paths and documentation. Original reference designs remain outside this source tree in the accompanying submission package. Proper names of people, clinics and places retain their spelling.

## Acceptance evidence

- 45 automated checks in 12 test files cover the account, booking, favorites and clinic integration behavior, including a memory-port test. Use the lockfile and the documented test command to reproduce them.
- Browser checks on 30 November 2026 exercised booking from a favorite, review before confirmation, confirmation, persistent history, keep/cancel actions, two-account isolation, actual pointer dragging, persisted order and 360 px move buttons.
- Routes were checked at 360, 768 and 1280 px for rendered content and horizontal overflow. The booking review and account controls were visually inspected on mobile; tablet booking was inspected separately.
- Cookie acceptance, remembered clinic after reload and a compatible booking link were checked in the browser.
- Geolocation success, permission denial, unavailable position, timeout and unsupported browser are simulated in automated tests. Contact integration tests verify manual fallback and a late location response. These tests do not claim that real-device location permissions were granted.
- Production build and a clean-clone install/test/build passed for `release/1.1.0`. The result and dependency audit scope are recorded in `test-checklist.md`.

## Git delivery

1. Integrate verified feature PRs into `develop`, retaining their commits and authors.
2. Prepare `release/1.1.0` from `develop`. The existing `v1.0.0` and `v1.0.1` tags are preserved.
3. Merge the verified release into `main`, tag `v1.1.0`, and return the release changes to `develop`.
4. Reproduce the tagged version from a clean clone with `npm ci`, `npm test -- --watch=false` and `npm run build`.
5. Submit the repository URL and final tag; the source archive is a portable copy, while GitHub retains contribution history.

Peer review may take place after integration as agreed by the team. A merged PR does not imply that Mariana approved it. There are no unfinished code dependencies in Santiago's scope on the currently published public implementation.

## Human steps still required

- Mariana can review the integrated changes and include any additional work she is developing separately. New work requires fresh acceptance and a new release tag.
- The repository owner handles collaborator administration; Santiago has write access, not repository administration. Git authorship and repository access are separate settings.
- Each team member must rehearse and attend the individual demonstration.
- Submit the repository, tag, original mockups and requested archive through the class's designated channel. That channel and any institutional submission credentials are outside the application.

## Running the source archive

Extract the package, open the `vitalis` directory and run:

```sh
npm ci
npm start
```

Open `http://localhost:4200`. Use fictional account details. Node, npm and Angular versions are listed in the root README. No backend credentials or external map keys are required.
