import { Injectable } from '@angular/core';
import { Coordinates } from '../domain/models';
import { LocationPort } from '../application/ports';

// Convert browser permission errors into messages with a manual fallback.
@Injectable()
export class BrowserLocationAdapter implements LocationPort {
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
}
