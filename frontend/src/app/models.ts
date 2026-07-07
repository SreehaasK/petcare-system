export type Role = 'CLIENT' | 'ADMIN';

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface AuthResponse {
  token: string;
  id: number;
  fullName: string;
  email: string;
  role: Role;
}

export interface Pet {
  id: number;
  name: string;
  species?: string;
  breed?: string;
  age?: number;
  ownerId: number;
  ownerName: string;
}

export interface PetRequest {
  name: string;
  species?: string;
  breed?: string;
  age?: number | null;
}

export interface Appointment {
  id: number;
  petId: number;
  petName: string;
  clientId: number;
  clientName: string;
  appointmentTime: string;
  reason: string;
  notes?: string;
  status: AppointmentStatus;
}

export interface AppointmentRequest {
  petId: number;
  appointmentTime: string;
  reason: string;
  notes?: string;
}

export interface Client {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  createdAt: string;
  pets: Pet[];
}
