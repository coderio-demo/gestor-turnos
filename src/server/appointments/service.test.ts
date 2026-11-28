import { describe, expect, it } from 'vitest';
import { createContext } from '../context';
import { AppointmentError } from './service';

const NOW = Date.parse('2030-06-01T00:00:00.000Z');

function setup() {
  return createContext(() => NOW).appointments;
}

describe('appointment service', () => {
  it('reschedules a scheduled appointment to a free slot', () => {
    const service = setup();
    const updated = service.reschedule(1, '2031-03-10T14:00:00.000Z');
    expect(updated.startsAt).toBe('2031-03-10T14:00:00.000Z');
    expect(updated.patientName).toBe('Lucia Fernandez');
  });

  it('rejects times in the past and off the grid', () => {
    const service = setup();
    expect(() => service.reschedule(1, '2029-03-10T09:00:00.000Z')).toThrow(AppointmentError);
    expect(() => service.reschedule(1, '2031-03-10T09:10:00.000Z')).toThrow(AppointmentError);
    expect(() => service.reschedule(1, undefined)).toThrow(AppointmentError);
  });

  it('does not reschedule cancelled or completed appointments', () => {
    const service = setup();
    expect(() => service.reschedule(9, '2031-03-10T14:00:00.000Z')).toThrow(/vigentes/);
    expect(() => service.reschedule(10, '2031-03-10T14:00:00.000Z')).toThrow(/vigentes/);
  });

  it('builds the doctor agenda for a day in order', () => {
    const agenda = setup().agenda('doc-1', '2031-03-10');
    expect(agenda.map((item) => item.id)).toEqual([1, 9, 3, 4]);
  });
});
