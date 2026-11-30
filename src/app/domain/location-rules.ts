import { Clinic, Coordinates } from './models';

// Distance is a straight-line estimate, not a route calculation.
export function distanceKm(from: Coordinates, to: Coordinates): number {
  const radians = Math.PI / 180;
  const latitude = (to.latitude - from.latitude) * radians;
  const longitude = (to.longitude - from.longitude) * radians;
  const a =
    Math.sin(latitude / 2) ** 2 +
    Math.cos(from.latitude * radians) *
      Math.cos(to.latitude * radians) *
      Math.sin(longitude / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, a)));
}

export function nearestClinic(position: Coordinates, clinics: Clinic[]): Clinic {
  if (!clinics.length) throw new Error('There are no clinics available.');
  return clinics.reduce((nearest, clinic) =>
    distanceKm(position, clinic) < distanceKm(position, nearest) ? clinic : nearest,
  );
}
