import { describe, expect, it } from 'vitest';
import type { PublicUser } from '../../shared/types';
import { daySlots, findConflict, freeSlots, isOnSlotGrid, overlaps, visibleTo } from './rules';
import { buildSeedAppointments } from './seed';

const patient: PublicUser = { id: 'pat-1', name: 'Lucia', role: 'patient' };
const doctor: PublicUser = { id: 'doc-2', name: 'Dra. Cruz', role: 'doctor' };
const reception: PublicUser = { id: 'rec-1', name: 'Sofia', role: 'receptionist' };

describe('visibility in listings', () => {
  const all = buildSeedAppointments();

  it('shows a patient only their own appointments', () => {
    const ids = visibleTo(patient, all).map((item) => item.id);
    expect(ids).toEqual([1, 2, 7, 10]);
  });

  it('shows a doctor their own agenda and reception everything', () => {
    expect(visibleTo(doctor, all).every((item) => item.doctorId === 'doc-2')).toBe(true);
    expect(visibleTo(reception, all)).toHaveLength(all.length);
  });
});

describe('time slots', () => {
  it('detects overlapping intervals', () => {
    const base = { startsAt: '2031-03-10T09:00:00.000Z', durationMinutes: 30 };
    expect(overlaps(base, { startsAt: '2031-03-10T09:15:00.000Z', durationMinutes: 30 })).toBe(true);
    expect(overlaps(base, { startsAt: '2031-03-10T09:30:00.000Z', durationMinutes: 30 })).toBe(false);
  });

  it('ignores cancelled appointments when looking for conflicts', () => {
    const all = buildSeedAppointments();
    const request = { doctorId: 'doc-1', startsAt: '2031-03-10T09:30:00.000Z', durationMinutes: 30 };
    expect(findConflict(all, request)).toBeUndefined();
    expect(findConflict(all, { ...request, startsAt: '2031-03-10T10:00:00.000Z' })?.id).toBe(3);
  });

  it('accepts only half-hour marks inside clinic hours', () => {
    expect(isOnSlotGrid('2031-03-10T09:30:00.000Z')).toBe(true);
    expect(isOnSlotGrid('2031-03-10T09:15:00.000Z')).toBe(false);
    expect(isOnSlotGrid('2031-03-10T20:00:00.000Z')).toBe(false);
    expect(isOnSlotGrid('no-es-fecha')).toBe(false);
  });

  it('lists 18 slots per day and removes the taken ones', () => {
    expect(daySlots('2031-03-10')).toHaveLength(18);
    const free = freeSlots(buildSeedAppointments(), 'doc-1', '2031-03-10', Date.parse('2030-01-01T00:00:00Z'));
    expect(free).not.toContain('2031-03-10T09:00:00.000Z');
    expect(free).toContain('2031-03-10T09:30:00.000Z');
  });
});
