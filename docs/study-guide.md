# Individual demonstration study guide

Both team members must explain the complete application and make a small change without relying on the other person's files being unfamiliar. Start with the following paths, then rehearse the walkthrough in `demo-script.md`.

## Reading order

1. `src/app/app.ts` and `app.routes.ts`: the shell contains shared header/footer and the route outlet; route entries lazy-load individual pages.
2. `src/app/domain/models.ts` and `infrastructure/demo-catalog.adapter.ts`: understand the data shapes and the IDs linking doctors, specialties and clinics.
3. `presentation/pages/auth/register.component.ts`, `register.component.html`, `auth-form.ts` and `application/auth.service.ts`: follow form validation, account creation and the session signal.
4. `presentation/pages/auth/auth.guard.ts`: explain why a signed-out visitor gets a URL tree for sign-in and how `returnUrl` preserves the chosen doctor.
5. `presentation/pages/appointments/new-appointment.component.ts` and `.html`, then `application/appointments.service.ts`: follow selections, derived availability, review and the final write-time checks.
6. `presentation/pages/account/account.component.ts` and `.html`: understand the current-account filter and confirmation before cancellation.
7. `presentation/pages/account/favorite-list.component.ts` and `.html`, then `application/favorites.service.ts`: explain how dragging and move buttons call the same ordering logic.
8. `application/cookie.service.ts`, `application/geolocation.service.ts` and `presentation/pages/public/contact.component.ts`: connect consent, preferred clinic, nearest clinic and the manual fallback.

## Questions and short explanations

**What is data binding here?** Interpolation such as `{{ message() }}` renders values. Property binding such as `[disabled]="busy()"` updates an element property. Event binding such as `(click)="cancel(id)"` invokes a handler. Reactive form bindings connect inputs to typed controls.

**Why use a service?** Components handle the page's state and interaction. Shared services own account, booking, favorite, cookie and location rules. A new screen can reuse the same validation and persistence.

**What is a guard?** A function run before entering a route. Our guard returns true for a session or a Router URL tree for sign-in. A browser guard demonstrates navigation control; it is not server authorization.

**Why signals and computed values?** A signal stores reactive state. A computed value derives information, such as clinic choices or current-user favorites, and updates when its dependencies change. Computed values do not write local storage.

**Where is an observable used?** The booking form exposes `valueChanges`, an observable. `toSignal` connects those emissions to the computed selections and availability; it manages the subscription with the component's lifecycle.

**What is the lifecycle relevant to this app?** Dependency injection and field initialization prepare the component. Angular renders bindings and updates them as state changes. Component-scoped utilities such as `toSignal` are cleaned up when the component is destroyed. The booking constructor adjusts the initial clinic/time for a preselected doctor.

**Why validate twice?** The form gives immediate feedback. The booking service rechecks the latest stored data when confirming because a slot can be taken after the review page opens.

**How is data kept separate?** Each appointment and favorite stores `userId`. Reads filter by the current account. Cancellation verifies ownership again. Frontend filtering is part of the local demo, not a production privacy boundary.

**How is mobile supported?** Shared SCSS changes navigation and grid layouts at breakpoints. Flexible widths prevent horizontal overflow. Favorites offer named move buttons as a touch and keyboard alternative to dragging.

## Ten minute change exercises

1. Change the minimum password length. Update the form validator, HTML attribute and help text, service minimum and related test. Follow `authentication.md`.
2. Add a new booking time in the `APPOINTMENT_TIMES` constant. Verify it appears for a future date, can be reserved and disappears after confirmation.
3. Add a new required booking field. Extend the input model, control, labelled HTML field, summary and storage checks, then update the booking test.
4. Change a favorite status message. Locate the action handler, edit the string and demonstrate both dragging and a move button.
5. Change a cookie's lifetime. Locate `chooseConsent` or `rememberClinic`, adjust days and verify consent, reset and reload behavior.
6. Change the geolocation timeout. Edit `getCurrentPosition` options in `infrastructure/browser-location.adapter.ts`, keep error handling and demonstrate manual selection after a simulated timeout.

Run `npm test -- --watch=false` and `npm run build` after functional changes. Practice on a separate branch and preserve the verified release tag. The actual individual oral demonstration must be completed by each student.
