import { inject, Injectable } from '@angular/core';
import { CatalogPort } from './ports';
import { Clinic, Doctor, Specialty } from '../domain/models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly catalog = inject(CatalogPort);
  getDoctors(): Doctor[] {
    return this.catalog.getDoctors();
  }
  getSpecialties(): Specialty[] {
    return this.catalog.getSpecialties();
  }
  getClinics(): Clinic[] {
    return this.catalog.getClinics();
  }
  doctor(id: string): Doctor | undefined {
    return this.getDoctors().find((doctor) => doctor.id === id);
  }
  clinic(id: string): Clinic | undefined {
    return this.getClinics().find((clinic) => clinic.id === id);
  }
}
