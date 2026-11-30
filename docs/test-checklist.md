# Acceptance checklist

| Scenario          | What to verify                                                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Production build  | `npm run build` writes the static bundle.                                                                                                                                |
| Tests             | `npm test -- --watch=false` checks registration rules, routing and booking validation.                                                                                   |
| Public views      | Four independent menu routes, active navigation, 404, specialty filtering and carousel controls.                                                                         |
| Responsive        | Public pages at 360, 768 and 1280 px. Check hamburger navigation and the account page at 360 px.                                                                         |
| Forms             | Invalid input disables submission and reports the individual problems. A valid demo account persists.                                                                    |
| Guard and session | A signed-out visit redirects to sign-in and preserves `doctorId`. Reload restores the session. Sign-out blocks protected routes.                                         |
| Appointment       | Switch doctors to check clinic compatibility. Review and confirm a future slot. Reload, check a duplicate slot, cancel and verify a second account has separate records. |
| Favorites         | Add two doctors, drag to reorder, reload, move with buttons at 360 px and remove a favorite.                                                                             |
| Cookies           | Accept, choose a clinic, reload, reset and decline. Inspect `vitalis-consent` and `vitalis-clinic` in DevTools.                                                          |
| Location          | Grant a simulated Bogotá location, deny permission and simulate a timeout. Verify a useful result or error and check the manual picker.                                  |

Each team member should repeat the submission walkthrough with a fresh browser profile.

## Local verification

- Production build and development server completed successfully.
- Fifteen Vitest checks passed across five files after the authentication review on 30 November 2026. Authentication checks cover registration validation, actual credential verification, duplicate emails, restored sessions, sign-out, damaged storage, storage failures and guarded navigation.
- Chrome passed the public routes at 360, 768 and 1280 px, the mobile menu, account creation, invalid and valid sign-in, guarded return URLs, persistent bookings, duplicate-slot rejection, cancellation and account isolation.
- Chrome also passed drag-and-drop reordering, mobile move buttons, cookie accept/read/reset/decline, local newsletter sign-up and simulated geolocation success, denial and timeout.
