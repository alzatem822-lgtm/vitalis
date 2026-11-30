// Shared business data stays independent of the browser and Angular.
export interface User {
  id: string;
  fullName: string;
  email: string;
}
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
  imageUrl: string;
}
export interface Booking {
  doctorId: string;
  clinicId: string;
  date: string;
  time: string;
}
export interface Appointment extends Booking {
  id: string;
  userId: string;
  status: 'confirmed' | 'cancelled';
}
export interface FavoriteDoctor {
  userId: string;
  doctorId: string;
  order: number;
}
export interface LoginInput {
  email: string;
  password: string;
}
export interface RegisterInput extends LoginInput {
  fullName: string;
}
export interface Coordinates {
  latitude: number;
  longitude: number;
}
