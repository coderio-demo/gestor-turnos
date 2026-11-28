import type { AppointmentView, DoctorSummary, LoginResponse, PublicUser } from '../shared/types';

const TOKEN_KEY = 'gestor-turnos.token';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body) headers.set('Content-Type', 'application/json');
  const response = await fetch(`/api${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;
  const body = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new ApiError(response.status, body.error ?? 'No se pudo completar la operacion');
  return body as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  me: () => request<PublicUser>('/auth/me'),
  listAppointments: () => request<AppointmentView[]>('/appointments'),
  getAppointment: (id: number) => request<AppointmentView>(`/appointments/${id}`),
  reschedule: (id: number, startsAt: string) =>
    request<AppointmentView>(`/appointments/${id}`, { method: 'PATCH', body: JSON.stringify({ startsAt }) }),
  cancel: (id: number) => request<AppointmentView>(`/appointments/${id}/cancel`, { method: 'POST' }),
  doctors: () => request<DoctorSummary[]>('/doctors'),
  slots: (doctorId: string, date: string) =>
    request<string[]>(`/doctors/${doctorId}/slots?date=${encodeURIComponent(date)}`),
  agenda: (doctorId: string, date: string) =>
    request<AppointmentView[]>(`/doctors/${doctorId}/agenda?date=${encodeURIComponent(date)}`),
};
