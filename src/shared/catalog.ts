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

// Selected once for the demo. Both maps read these same fixed coordinates.
export const clinics: Clinic[] = [
  { id: 'manizales', name: 'Vitalis Manizales', address: 'Manizales, Caldas', latitude: 5.06854, longitude: -75.51836 },
  { id: 'bajo-tablazo', name: 'Vitalis Bajo Tablazo', address: 'Bajo Tablazo, Manizales', latitude: 5.02839, longitude: -75.53699 },
  { id: 'villamaria', name: 'Vitalis Villamaría', address: 'Villamaría, Caldas', latitude: 5.04459, longitude: -75.51543 },
  { id: 'chinchina', name: 'Vitalis Chinchiná', address: 'Chinchiná, Caldas', latitude: 4.98327, longitude: -75.60288 },
  { id: 'salamina', name: 'Vitalis Salamina', address: 'Salamina, Caldas', latitude: 5.40676, longitude: -75.48634 },
  { id: 'riosucio', name: 'Vitalis Riosucio', address: 'Riosucio, Caldas', latitude: 5.42106, longitude: -75.70277 },
  { id: 'manzanares', name: 'Vitalis Manzanares', address: 'Manzanares, Caldas', latitude: 5.25282, longitude: -75.15542 },
];

const previousClinicNames: Record<string, string> = {
  chico: 'Chicó Clinic',
  usaquen: 'Usaquén Clinic',
  teusaquillo: 'Teusaquillo Clinic',
};

export function clinicName(id: string) {
  return clinics.find(clinic => clinic.id === id)?.name ?? previousClinicNames[id];
}

export const doctors: Doctor[] = [
  { id: 'elina', fullName: 'Dr. Elina Josh', role: 'Cardiologist', specialtyId: 'cardiology', clinicIds: ['manizales', 'bajo-tablazo', 'salamina'] },
  { id: 'adam', fullName: 'Dr. Adam View', role: 'Surgeon', specialtyId: 'surgery', clinicIds: ['manizales', 'villamaria', 'riosucio'] },
  { id: 'mia', fullName: 'Dr. Mia Mike', role: 'Pediatrician', specialtyId: 'primary-care', clinicIds: ['bajo-tablazo', 'villamaria', 'chinchina'] },
  { id: 'noah', fullName: 'Dr. Noah Ellis', role: 'Radiologist', specialtyId: 'diagnostics', clinicIds: ['manizales', 'chinchina', 'manzanares'] },
  { id: 'olivia', fullName: 'Dr. Olivia Reed', role: 'Cardiologist', specialtyId: 'cardiology', clinicIds: ['manizales', 'salamina', 'riosucio'] },
  { id: 'liam', fullName: 'Dr. Liam Stone', role: 'Family Physician', specialtyId: 'primary-care', clinicIds: ['manizales', 'bajo-tablazo', 'villamaria', 'chinchina', 'salamina', 'riosucio', 'manzanares'] },
];
