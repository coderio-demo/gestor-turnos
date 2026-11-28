import { describe, expect, it } from 'vitest';
import { can } from './roles';

describe('role permissions', () => {
  it('lets patients list and reschedule appointments', () => {
    expect(can('patient', 'appointments:list')).toBe(true);
    expect(can('patient', 'appointments:reschedule')).toBe(true);
  });

  it('keeps the agenda away from patients and reception, and open for doctors', () => {
    expect(can('patient', 'agenda:read')).toBe(false);
    expect(can('receptionist', 'agenda:read')).toBe(false);
    expect(can('doctor', 'agenda:read')).toBe(true);
  });
});
