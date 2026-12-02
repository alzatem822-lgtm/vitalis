import { Injectable } from '@angular/core';
import { Clinic, Doctor, Specialty } from '../models';

const SPECIALTIES: Specialty[] = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    description: 'Personalized evaluation and ongoing care for your heart.',
    icon: 'heart',
  },
  {
    id: 'diagnostics',
    name: 'Diagnostics',
    description: 'Accurate testing to help you understand your next step.',
    icon: 'scan',
  },
  {
    id: 'surgery',
    name: 'Surgery',
    description: 'Expert surgical care from consultation through recovery.',
    icon: 'activity',
  },
  {
    id: 'primary-care',
    name: 'Primary & First Aid',
    description: 'Everyday care for your family and timely help for minor injuries.',
    icon: 'case',
  },
];
const CLINICS: Clinic[] = [
  {
    id: 'chico',
    name: 'Chicó Clinic',
    address: 'Chicó, Bogotá',
    latitude: 4.6765,
    longitude: -74.0525,
  },
  {
    id: 'usaquen',
    name: 'Usaquén Clinic',
    address: 'Usaquén, Bogotá',
    latitude: 4.6987,
    longitude: -74.0319,
  },
  {
    id: 'teusaquillo',
    name: 'Teusaquillo Clinic',
    address: 'Teusaquillo, Bogotá',
    latitude: 4.6331,
    longitude: -74.0742,
  },
];
const DOCTORS: Doctor[] = [
  {
    id: 'elina',
    fullName: 'Dr. Elina Josh',
    role: 'Cardiologist',
    specialtyId: 'cardiology',
    clinicIds: ['chico', 'usaquen'],
    imageUrl: 'images/elina.jpg',
  },
  {
    id: 'adam',
    fullName: 'Dr. Adam View',
    role: 'Surgeon',
    specialtyId: 'surgery',
    clinicIds: ['chico', 'teusaquillo'],
    imageUrl: 'images/adam.jpg',
  },
  {
    id: 'mia',
    fullName: 'Dr. Mia Mike',
    role: 'Pediatrician',
    specialtyId: 'primary-care',
    clinicIds: ['usaquen', 'teusaquillo'],
    imageUrl: 'images/mia.jpg',
  },
  {
    id: 'noah',
    fullName: 'Dr. Noah Ellis',
    role: 'Radiologist',
    specialtyId: 'diagnostics',
    clinicIds: ['chico', 'usaquen'],
    imageUrl: 'images/noah.jpg',
  },
  {
    id: 'olivia',
    fullName: 'Dr. Olivia Reed',
    role: 'Cardiologist',
    specialtyId: 'cardiology',
    clinicIds: ['teusaquillo'],
    imageUrl: 'images/olivia.jpg',
  },
  {
    id: 'liam',
    fullName: 'Dr. Liam Stone',
    role: 'Family Physician',
    specialtyId: 'primary-care',
    clinicIds: ['chico', 'usaquen', 'teusaquillo'],
    imageUrl: 'images/liam.jpg',
  },
];

@Injectable({ providedIn: 'root' })
export class CatalogService {
  getDoctors(): Doctor[] {
    return DOCTORS;
  }
  getSpecialties(): Specialty[] {
    return SPECIALTIES;
  }
  getClinics(): Clinic[] {
    return CLINICS;
  }

  doctor(id: string): Doctor | undefined {
    return DOCTORS.find((doctor) => doctor.id === id);
  }

  clinic(id: string): Clinic | undefined {
    return CLINICS.find((clinic) => clinic.id === id);
  }
}
