import type { Appointment, AppointmentView, PublicUser } from '../../shared/types';
import type { UserStore } from '../users/store';
import type { AppointmentStore } from './store';
import { freeSlots, isOnSlotGrid, visibleTo } from './rules';

export class AppointmentError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface AppointmentService {
  listFor(user: PublicUser): AppointmentView[];
  get(id: number): AppointmentView | undefined;
  raw(id: number): Appointment | undefined;
  reschedule(id: number, startsAt: unknown): AppointmentView;
  cancel(id: number): AppointmentView;
  agenda(doctorId: string, day: string): AppointmentView[];
  slots(doctorId: string, day: string): string[];
}

export function createAppointmentService(
  store: AppointmentStore,
  users: UserStore,
  clock: () => number,
): AppointmentService {
  const nameOf = (id: string): string => users.findById(id)?.name ?? 'Desconocido';
  const view = (appointment: Appointment): AppointmentView => ({
    ...appointment,
    patientName: nameOf(appointment.patientId),
    doctorName: nameOf(appointment.doctorId),
  });
  const byStart = (a: Appointment, b: Appointment): number => Date.parse(a.startsAt) - Date.parse(b.startsAt);

  return {
    listFor: (user) => visibleTo(user, store.list()).sort(byStart).map(view),
    get(id) {
      const found = store.get(id);
      return found ? view(found) : undefined;
    },
    raw: (id) => store.get(id),
    reschedule(id, startsAt) {
      const current = store.get(id);
      if (!current) throw new AppointmentError(404, 'El turno no existe');
      if (current.status !== 'scheduled') throw new AppointmentError(409, 'Solo se pueden reprogramar turnos vigentes');
      if (typeof startsAt !== 'string' || !isOnSlotGrid(startsAt)) {
        throw new AppointmentError(400, 'El horario no es valido');
      }
      if (Date.parse(startsAt) <= clock()) throw new AppointmentError(400, 'El horario debe ser futuro');
      const updated = store.update(id, { startsAt: new Date(startsAt).toISOString() });
      return view(updated as Appointment);
    },
    cancel(id) {
      const current = store.get(id);
      if (!current) throw new AppointmentError(404, 'El turno no existe');
      if (current.status === 'completed') throw new AppointmentError(409, 'El turno ya fue realizado');
      return view(store.update(id, { status: 'cancelled' }) as Appointment);
    },
    agenda: (doctorId, day) =>
      store
        .list()
        .filter((item) => item.doctorId === doctorId && item.startsAt.startsWith(day))
        .sort(byStart)
        .map(view),
    slots: (doctorId, day) => freeSlots(store.list(), doctorId, day, clock()),
  };
}
