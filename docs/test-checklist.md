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

- 45 automated tests pass across 12 files. These cover account registration and credentials, session persistence, guards, booking validation and cancellation ownership, duplicate slots, favorite ordering and account isolation, storage failures, cookies and clinic integration. A memory-port test also verifies booking without browser adapters.
- Browser checks on 30 November 2026 passed registration, invalid and valid sign-in, guarded return URLs, session after reload, booking review/confirmation, persistent history, keep/cancel prompts and two-account isolation.
- Actual pointer dragging changed favorite order and reload retained it. Move buttons and booking review work at 360 px. All application routes and the 404 were checked at 360, 768 and 1280 px without horizontal overflow; tablet booking was inspected separately.
- Browser cookie acceptance, clinic selection, remembered clinic after reload and compatible booking navigation passed. Browser console inspection returned no errors in the exercised flow.
- Geolocation success, permission denial, unavailable position, timeout and unsupported browser are simulated in automated tests. Contact tests verify manual fallback and late responses. No real-device location grant is claimed by these checks.
- A fresh remote clone of `release/1.1.0` passed `npm ci`, all 45 tests in 12 files and `npm run build` on 30 November 2026. The initial production bundle is approximately 341 kB before transfer compression. Production-dependency audit reported zero advisories; the existing development toolchain reports moderate advisories and was not upgraded during this delivery.

See [Delivery](delivery.md) for package contents and the human submission steps, and [Study guide](study-guide.md) for individual code explanations and modification exercises.

## Layer and selector regression

After the structural refactor, the existing 44 scenarios remain covered and one memory-port test was added. Domain imports and application/presentation browser boundaries were checked. Label and ARIA references resolve correctly.

Browser regression on 30 November 2026 covered registration with the renamed IDs, preserved doctor selection, confirmation, cancellation, session and order after reload, pointer dragging and mobile move buttons. All ten routes at 360, 768 and 1280 px rendered without horizontal overflow or broken label/ARIA references. Mobile navigation opened and closed after route selection. The exercised browser flow reported no console errors.
