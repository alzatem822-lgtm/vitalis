import { inject, Injectable } from '@angular/core';
import { Clinic, Coordinates } from '../domain/models';
import { nearestClinic } from '../domain/location-rules';
import { LocationPort } from './ports';

@Injectable({ providedIn: 'root' })
export class GeolocationService {
  private readonly location = inject(LocationPort);
  getPosition(): Promise<Coordinates> {
    return this.location.getPosition();
  }
  findNearestClinic(position: Coordinates, clinics: Clinic[]): Clinic {
    return nearestClinic(position, clinics);
  }
}
