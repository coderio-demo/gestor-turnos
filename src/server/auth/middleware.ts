import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { PublicUser } from '../../shared/types';
import type { UserStore } from '../users/store';
import type { SessionStore } from './sessions';
import type { TokenSigner } from './tokens';
import { can, type Action } from './roles';

declare module 'express-serve-static-core' {
  interface Request {
    user?: PublicUser;
    sessionId?: string;
  }
}

export interface AuthDeps {
  signer: TokenSigner;
  sessions: SessionStore;
  users: UserStore;
  clock: () => number;
}

function readBearer(req: Request): string | null {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

export function createAuthenticate(deps: AuthDeps): RequestHandler {
  return (req, _res, next) => {
    const token = readBearer(req);
    const payload = token ? deps.signer.verify(token, deps.clock()) : null;
    const session = payload ? deps.sessions.get(payload.sid) : undefined;
    const user = session ? deps.users.findById(session.userId) : undefined;
    if (session && user) {
      req.user = { id: user.id, name: user.name, role: user.role };
      req.sessionId = session.id;
    }
    next();
  };
}

export function requireSession(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'No hay una sesion activa' });
    return;
  }
  next();
}

export function authorize(action: Action): RequestHandler {
  return (req, res, next) => {
    if (!can(req.user?.role, action)) {
      res.status(403).json({ error: 'No tiene permiso para realizar esta accion' });
      return;
    }
    next();
  };
}
