# Changelog

## 1.1.0

- Organize the application into domain, application, infrastructure and presentation layers.
- Isolate browser storage, password hashing, cookies, geolocation and demo data behind small ports.
- Remove Angular CDK from favorite ordering rules and keep it in the presentation layer.
- Separate page and layout templates with consistent component filenames.
- Give CSS classes, theme variables and form IDs descriptive names.
- Add short single-line comments, an architecture map and a memory-port regression test.
- Preserve existing routes, saved account data, cookie names and all prior rubric behavior.

## 1.0.1

- Separated registration, sign-in, account and favorite templates from their TypeScript logic.
- Completed account/session verification and accessible sign-in invalid states.
- Rejected unknown doctors, incompatible booking reviews and repeated confirmations.
- Enforced signed-in ownership and future status when cancelling appointments.
- Preserved favorite selections after write failures and prevented overlapping actions.
- Added persistent account, booking, favorite, cookie and geolocation integration checks.
- Documented authentication, booking, favorites, requirement evidence and individual change exercises.
- Added Santiago Castro Marlés to the team and recorded the agreed Git workflow.

## 1.0.0

- Add a responsive Angular site with a specialty directory, doctor filtering and clinic selection.
- Add local account registration, sign-in, guarded routes and appointment booking with cancellation.
- Add favorite doctors, drag-and-drop reordering, cookie preferences and geolocation.
- Include design references, acceptance checks and a demonstration script.
