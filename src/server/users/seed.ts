import type { Role } from '../../shared/types';
import { hashPassword } from '../auth/passwords';

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
}

export const DEMO_PASSWORD = 'demo1234';

const SEED: Array<Omit<UserRecord, 'passwordHash'>> = [
  { id: 'pat-1', email: 'lucia.fernandez@clinica.test', name: 'Lucia Fernandez', role: 'patient' },
  { id: 'pat-2', email: 'martin.ortega@clinica.test', name: 'Martin Ortega', role: 'patient' },
  { id: 'pat-3', email: 'carla.benitez@clinica.test', name: 'Carla Benitez', role: 'patient' },
  { id: 'rec-1', email: 'sofia.ramos@clinica.test', name: 'Sofia Ramos', role: 'receptionist' },
  { id: 'doc-1', email: 'andres.molina@clinica.test', name: 'Dr. Andres Molina', role: 'doctor' },
  { id: 'doc-2', email: 'valeria.cruz@clinica.test', name: 'Dra. Valeria Cruz', role: 'doctor' },
  { id: 'bil-1', email: 'hernan.paz@clinica.test', name: 'Hernan Paz', role: 'billing' },
];

export function buildSeedUsers(): UserRecord[] {
  const passwordHash = hashPassword(DEMO_PASSWORD);
  return SEED.map((user) => ({ ...user, passwordHash }));
}
