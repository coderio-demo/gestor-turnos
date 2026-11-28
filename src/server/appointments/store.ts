import type { Appointment } from '../../shared/types';

export interface AppointmentStore {
  list(): Appointment[];
  get(id: number): Appointment | undefined;
  update(id: number, patch: Partial<Pick<Appointment, 'startsAt' | 'status'>>): Appointment | undefined;
}

export function createAppointmentStore(initial: Appointment[]): AppointmentStore {
  const items = new Map(initial.map((item) => [item.id, { ...item }]));
  return {
    list: () => [...items.values()].map((item) => ({ ...item })),
    get(id) {
      const found = items.get(id);
      return found ? { ...found } : undefined;
    },
    update(id, patch) {
      const found = items.get(id);
      if (!found) return undefined;
      const next = { ...found, ...patch };
      items.set(id, next);
      return { ...next };
    },
  };
}
