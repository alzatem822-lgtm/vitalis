# Favorite doctors guide

The account page lets a patient save doctors, sort them in a useful order and start a booking from each saved card. Desktop drag and drop and the mobile move buttons use the same persistence method.

## Files

- `src/app/presentation/pages/account/favorite-list.component.html`: doctor picker, drag handles, booking links, move and remove buttons, and status message.
- `src/app/presentation/pages/account/favorite-list.component.ts`: selection, visible doctor choices, pending state and action handlers.
- `src/app/application/favorites.service.ts`: current-account filtering, unique doctor IDs, ordering and local persistence.
- `src/app/presentation/styles/_forms-and-account.scss`: favorite layout and the CDK preview, placeholder and drag animation.
- `src/app/domain/models.ts`: the `FavoriteDoctor` record has `userId`, `doctorId` and `order`.

## How ordering works

1. `ids()` returns the current patient's saved doctors in ascending order. It removes duplicates and ignores records for missing doctors.
2. The picker offers catalog doctors that are not already saved. Adding a valid doctor appends it to the list; duplicate additions do not create another record.
3. The CDK drop event gives the previous and current positions. The component identifies the moved doctor and calculates the offset.
4. `move(doctorId, offset)` is also called by Move up and Move down. The service checks the array bounds and moves the item with two explicit array operations.
5. The service preserves other accounts' records, assigns consecutive order values for the current account and writes `vitalis.favorites.v1` before updating its signal.
6. A status message confirms the result. During saving, additional actions and dragging are disabled. If saving fails, the selected doctor remains available for a retry and no success state is displayed.

The handle makes drag-and-drop intentional; the preview and placeholder provide visual feedback. Move buttons provide a keyboard and touch alternative. After reordering, Book appointment keeps the doctor ID in the destination URL.

## Changes to practice

- **Change a status message:** edit `add`, `remove` or `move` in `favorite-list.component.ts`.
- **Change a card layout:** edit `favorite-list.component.html`, keeping the button labels and booking query parameter.
- **Add a favorite limit:** enforce it in `FavoritesService.add`, expose a readable error and adjust the picker/submit state. Update the service test.
- **Change spacing:** adjust the `.favorite-doctor-card` rules and verify both 360 and 1280 px. Keep shared style changes coordinated with Mariana.

## Acceptance

Tests cover unique additions, persisted order, removal, account isolation, invalid doctors, boundary moves, damaged records, failed writes, mobile alternative controls, booking links, retry selection and repeated pending actions. Browser acceptance also exercises actual dragging and reload persistence; a simulated CDK event alone is not evidence of pointer support.
