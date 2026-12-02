import { Injectable } from '@angular/core';
import { Clinic, Coordinates } from '../models';

// Ask for location only after the patient presses the location button.
@Injectable({ providedIn: 'root' })
export class GeolocationService {
  getPosition(): Promise<Coordinates> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Location is unavailable in this browser. Choose a clinic below.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
        (error) => {
          const messages: Record<number, string> = {
            1: 'Location permission was denied. Choose a clinic below.',
            2: 'Your location could not be determined. Choose a clinic below.',
            3: 'The location request timed out. Try again or choose a clinic below.',
          };
          reject(
            new Error(messages[error.code] ?? 'Location is unavailable. Choose a clinic below.'),
          );
        },
        { timeout: 8000, maximumAge: 60_000 },
      );
    });
  }

  findNearestClinic(position: Coordinates, clinics: Clinic[]): Clinic {
    return clinics.reduce((nearest, clinic) =>
      distanceKm(position, clinic) < distanceKm(position, nearest) ? clinic : nearest,
    );
  }
}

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
