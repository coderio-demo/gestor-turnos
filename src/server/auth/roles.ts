export type Action =
  | 'appointments:list'
  | 'appointments:read'
  | 'appointments:reschedule'
  | 'appointments:cancel'
  | 'agenda:read';

const DENIED_ACTIONS: Record<string, readonly Action[]> = {
  patient: ['agenda:read'],
  receptionist: ['agenda:read'],
  doctor: [],
};

export function can(role: string | undefined, action: Action): boolean {
  const denied = DENIED_ACTIONS[role ?? ''] ?? [];
  return !denied.includes(action);
}
