import type { AppointmentStatus, Role } from '../shared/types';

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(iso));
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', { timeStyle: 'short', timeZone: 'UTC' }).format(new Date(iso));
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  scheduled: 'Programado',
  cancelled: 'Cancelado',
  completed: 'Realizado',
};

export const ROLE_LABELS: Record<Role, string> = {
  patient: 'Paciente',
  receptionist: 'Recepcion',
  doctor: 'Medico',
  billing: 'Facturacion',
};
