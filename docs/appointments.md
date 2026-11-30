# Appointment guide

The booking page collects a doctor, compatible clinic, date and time. Review displays a summary without saving. Confirm asks the service to validate and persist the booking. My account shows only the current user's records and offers confirmation before cancellation.

## Code map

| File                                                             | Purpose                                                                          |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `presentation/pages/appointments/new-appointment.component.ts`   | Form state, link parameters, available choices, review and confirmation.         |
| `presentation/pages/appointments/new-appointment.component.html` | Booking, review, errors and success states.                                      |
| `application/appointments.service.ts`                            | Future slots, duplicate checks, persistence, account isolation and cancellation. |
| `presentation/pages/account/account.component.ts`                | Current-user appointments sorted by date and cancellation state.                 |
| `presentation/pages/account/account.component.html`              | Account greeting, booking history and cancellation prompt.                       |
| `application/catalog.service.ts`                                 | Doctor and clinic IDs and their compatibility.                                   |

Paths are relative to `src/app`. Stored records implement the `Appointment` interface in `domain/models.ts`.

## Data flow

1. Public links supply optional `doctorId`, `clinicId` or `specialtyId`. Invalid IDs are ignored rather than accepted as catalog entries.
2. A remembered clinic can prefill the form. Changing the doctor clears an incompatible clinic and resets the time.
3. `toSignal` exposes form changes to computed clinic choices and available times. Unknown doctors have no offered slots.
4. Review checks compatible clinics and an available future time. It does not create a record.
5. Confirm reads the latest stored appointments inside the write lock. It checks the session, doctor, clinic, future time and conflicting bookings before writing.
6. Doctor conflicts apply across clinics: a doctor cannot have two confirmed bookings at the same date and time.
7. Successful persistence updates the service signal. The confirmation state prevents repeated confirmation from creating another booking.
8. The account view reads `forCurrentUser()`. Cancellation rechecks ownership and future status in the service; it rejects missing sessions and foreign or missing appointments. A cancellation changes status rather than deleting history, reopening the slot.

## Dates and storage

The browser's local date and time determine which slots are in the future. Dates use `YYYY-MM-DD`; times use `HH:mm`. `APPOINTMENT_TIMES` is the small, explicit demonstration schedule. `isFutureSlot` rejects malformed dates, impossible dates, past times and unsupported slots. Storage uses `vitalis.appointments.v1`; cancelled bookings remain in history.

Each write rereads persistent records. If another tab takes a slot after review, confirmation reports the conflict; Edit details returns to the form with the slot removed. Storage errors do not create an in-memory success state. Local browser storage remains a demo, not a shared clinical booking backend.

## Changes to practice

- **Add a time:** change `APPOINTMENT_TIMES` in `domain/appointment-rules.ts`; the selector reads it through availability. Add a test for the new time.
- **Change confirmation wording:** edit the confirmed branch in `new-appointment.component.html`.
- **Add an appointment field:** extend `Booking`, the form, HTML input and review summary, then update persistence validation and tests.
- **Change cancellation rules:** edit `cancel` in the service and the visible condition in `account.component.html` together.

## Acceptance

Service tests cover real persistence, a recreated service, duplicate slots across clinics and service instances, invalid doctors and clinics, past dates, ownership, missing sessions and failed storage. Component tests cover invalid links, compatible clinic changes, review before save, repeated confirmation, conflict recovery and invalid review values.
