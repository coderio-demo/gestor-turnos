import type { Appointment, PublicUser } from '../../shared/types';

export const SLOT_MINUTES = 30;
const FIRST_HOUR = 9;
const LAST_HOUR = 17;

export function ownsAppointment(user: PublicUser, appointment: Appointment): boolean {
  switch (user.role) {
    case 'patient':
      return appointment.patientId === user.id;
    case 'doctor':
      return appointment.doctorId === user.id;
    case 'receptionist':
      return true;
    default:
      return false;
  }
}

export function visibleTo(user: PublicUser, appointments: Appointment[]): Appointment[] {
  return appointments.filter((appointment) => ownsAppointment(user, appointment));
}

function endOf(startsAt: string, durationMinutes: number): number {
  return Date.parse(startsAt) + durationMinutes * 60_000;
}

export function overlaps(
  a: { startsAt: string; durationMinutes: number },
  b: { startsAt: string; durationMinutes: number },
): boolean {
  return Date.parse(a.startsAt) < endOf(b.startsAt, b.durationMinutes) && Date.parse(b.startsAt) < endOf(a.startsAt, a.durationMinutes);
}

export interface SlotRequest {
  doctorId: string;
  startsAt: string;
  durationMinutes: number;
  ignoreId?: number;
}

export function findConflict(appointments: Appointment[], request: SlotRequest): Appointment | undefined {
  return appointments.find(
    (appointment) =>
      appointment.status === 'scheduled' &&
      appointment.doctorId === request.doctorId &&
      appointment.id !== request.ignoreId &&
      overlaps(appointment, request),
  );
}

export function isOnSlotGrid(startsAt: string): boolean {
  const date = new Date(startsAt);
  if (Number.isNaN(date.getTime())) return false;
  const onGrid = date.getUTCMinutes() % SLOT_MINUTES === 0 && date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0;
  return onGrid && date.getUTCHours() >= FIRST_HOUR && date.getUTCHours() <= LAST_HOUR;
}

export function daySlots(day: string): string[] {
  const midnight = Date.parse(`${day}T00:00:00.000Z`);
  if (Number.isNaN(midnight)) return [];
  const slots: string[] = [];
  for (let hour = FIRST_HOUR; hour <= LAST_HOUR; hour += 1) {
    for (let minute = 0; minute < 60; minute += SLOT_MINUTES) {
      slots.push(new Date(midnight + (hour * 60 + minute) * 60_000).toISOString());
    }
  }
  return slots;
}

export function freeSlots(appointments: Appointment[], doctorId: string, day: string, now: number): string[] {
  return daySlots(day).filter(
    (slot) =>
      Date.parse(slot) > now &&
      !findConflict(appointments, { doctorId, startsAt: slot, durationMinutes: SLOT_MINUTES }),
  );
}
