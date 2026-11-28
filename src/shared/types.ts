export type Role = 'patient' | 'receptionist' | 'doctor' | 'billing';

export interface PublicUser {
  id: string;
  name: string;
  role: Role;
}

export type AppointmentStatus = 'scheduled' | 'cancelled' | 'completed';

export interface Appointment {
  id: number;
  patientId: string;
  doctorId: string;
  startsAt: string;
  durationMinutes: number;
  reason: string;
  status: AppointmentStatus;
}

export interface AppointmentView extends Appointment {
  patientName: string;
  doctorName: string;
}

export interface LoginResponse {
  token: string;
  user: PublicUser;
}

export interface DoctorSummary {
  id: string;
  name: string;
}
