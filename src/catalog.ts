export interface Specialty {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface Doctor {
  id: string;
  fullName: string;
  role: string;
  specialtyId: string;
  clinicIds: string[];
}

export const specialties: Specialty[] = [
  { id: 'cardiology', name: 'Cardiology', description: 'Personalized evaluation and ongoing care for your heart.', icon: '♥' },
  { id: 'diagnostics', name: 'Diagnostics', description: 'Accurate testing to help you understand your next step.', icon: '◎' },
  { id: 'surgery', name: 'Surgery', description: 'Expert surgical care from consultation through recovery.', icon: '✦' },
  { id: 'primary-care', name: 'Primary & First Aid', description: 'Everyday care for your family and timely support for minor injuries.', icon: '✚' },
];

export const clinics: Clinic[] = [
  { id: 'chico', name: 'Chicó Clinic', address: 'Chicó, Bogotá', latitude: 4.6765, longitude: -74.0525 },
  { id: 'usaquen', name: 'Usaquén Clinic', address: 'Usaquén, Bogotá', latitude: 4.6987, longitude: -74.0319 },
  { id: 'teusaquillo', name: 'Teusaquillo Clinic', address: 'Teusaquillo, Bogotá', latitude: 4.6331, longitude: -74.0742 },
];

export const doctors: Doctor[] = [
  { id: 'elina', fullName: 'Dr. Elina Josh', role: 'Cardiologist', specialtyId: 'cardiology', clinicIds: ['chico', 'usaquen'] },
  { id: 'adam', fullName: 'Dr. Adam View', role: 'Surgeon', specialtyId: 'surgery', clinicIds: ['chico', 'teusaquillo'] },
  { id: 'mia', fullName: 'Dr. Mia Mike', role: 'Pediatrician', specialtyId: 'primary-care', clinicIds: ['usaquen', 'teusaquillo'] },
  { id: 'noah', fullName: 'Dr. Noah Ellis', role: 'Radiologist', specialtyId: 'diagnostics', clinicIds: ['chico', 'usaquen'] },
  { id: 'olivia', fullName: 'Dr. Olivia Reed', role: 'Cardiologist', specialtyId: 'cardiology', clinicIds: ['teusaquillo'] },
  { id: 'liam', fullName: 'Dr. Liam Stone', role: 'Family Physician', specialtyId: 'primary-care', clinicIds: ['chico', 'usaquen', 'teusaquillo'] },
];
