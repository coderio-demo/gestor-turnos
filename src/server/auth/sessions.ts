import { randomUUID } from 'node:crypto';

export interface Session {
  id: string;
  userId: string;
  expiresAt: number;
}

export interface SessionStore {
  create(userId: string): Session;
  get(id: string): Session | undefined;
  destroy(id: string): void;
}

export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export function createSessionStore(clock: () => number): SessionStore {
  const sessions = new Map<string, Session>();
  return {
    create(userId) {
      const session: Session = { id: randomUUID(), userId, expiresAt: clock() + SESSION_TTL_MS };
      sessions.set(session.id, session);
      return session;
    },
    get(id) {
      const session = sessions.get(id);
      if (!session) return undefined;
      if (session.expiresAt <= clock()) {
        sessions.delete(id);
        return undefined;
      }
      return session;
    },
    destroy(id) {
      sessions.delete(id);
    },
  };
}
