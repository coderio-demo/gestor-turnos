import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AppointmentView, LoginResponse } from '../shared/types';
import { createApp } from './app';
import { createContext } from './context';
import { DEMO_PASSWORD } from './users/seed';

let server: Server;
let base = '';

beforeAll(async () => {
  const app = createApp(createContext(() => Date.parse('2030-06-01T00:00:00.000Z')));
  await new Promise<void>((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});

afterAll(() => {
  server.close();
});

async function login(email: string): Promise<string> {
  const response = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: DEMO_PASSWORD }),
  });
  return ((await response.json()) as LoginResponse).token;
}

function call(token: string | null, path: string, init: RequestInit = {}) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${base}${path}`, { ...init, headers });
}

describe('login', () => {
  it('returns a token for valid credentials', async () => {
    expect(await login('lucia.fernandez@clinica.test')).toContain('.');
  });

  it('rejects a wrong password and requires a session for protected routes', async () => {
    const response = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'lucia.fernandez@clinica.test', password: 'mala' }),
    });
    expect(response.status).toBe(401);
    expect((await call(null, '/appointments')).status).toBe(401);
  });
});

describe('appointments api', () => {
  it('lists only the patient own appointments', async () => {
    const token = await login('lucia.fernandez@clinica.test');
    const items = (await (await call(token, '/appointments')).json()) as AppointmentView[];
    expect(items.map((item) => item.id)).toEqual([10, 1, 2, 7]);
  });

  it('lets a patient read and reschedule their own appointment', async () => {
    const token = await login('lucia.fernandez@clinica.test');
    expect((await call(token, '/appointments/1')).status).toBe(200);
    const response = await call(token, '/appointments/1', {
      method: 'PATCH',
      body: JSON.stringify({ startsAt: '2031-03-10T14:00:00.000Z' }),
    });
    expect(response.status).toBe(200);
  });

  it('lets a patient cancel their own appointment', async () => {
    const token = await login('martin.ortega@clinica.test');
    const response = await call(token, '/appointments/8/cancel', { method: 'POST' });
    expect(((await response.json()) as AppointmentView).status).toBe('cancelled');
  });

  it('shows reception every appointment', async () => {
    const token = await login('sofia.ramos@clinica.test');
    const items = (await (await call(token, '/appointments')).json()) as AppointmentView[];
    expect(items).toHaveLength(10);
  });

  it('shows a doctor their own agenda and denies it to patients', async () => {
    const doctorToken = await login('andres.molina@clinica.test');
    expect((await call(doctorToken, '/doctors/doc-1/agenda?date=2031-03-10')).status).toBe(200);
    expect((await call(doctorToken, '/doctors/doc-2/agenda?date=2031-03-10')).status).toBe(403);
    const patientToken = await login('carla.benitez@clinica.test');
    expect((await call(patientToken, '/doctors/doc-1/agenda?date=2031-03-10')).status).toBe(403);
  });
});
