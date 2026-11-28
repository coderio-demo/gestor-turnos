import { randomBytes } from 'node:crypto';
import { createAppointmentService, type AppointmentService } from './appointments/service';
import { buildSeedAppointments } from './appointments/seed';
import { createAppointmentStore } from './appointments/store';
import type { AuthDeps } from './auth/middleware';
import { createSessionStore } from './auth/sessions';
import { createTokenSigner } from './auth/tokens';
import { buildSeedUsers } from './users/seed';
import { createUserStore } from './users/store';

export interface AppContext {
  auth: AuthDeps;
  appointments: AppointmentService;
}

export function createContext(clock: () => number = Date.now): AppContext {
  const users = createUserStore(buildSeedUsers());
  const auth: AuthDeps = {
    signer: createTokenSigner(randomBytes(32)),
    sessions: createSessionStore(clock),
    users,
    clock,
  };
  const appointments = createAppointmentService(createAppointmentStore(buildSeedAppointments()), users, clock);
  return { auth, appointments };
}
