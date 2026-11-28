import { Router } from 'express';
import type { LoginResponse } from '../../shared/types';
import { requireSession, type AuthDeps } from './middleware';
import { hashPassword, verifyPassword } from './passwords';
import { SESSION_TTL_MS } from './sessions';

const UNKNOWN_USER_HASH = hashPassword('no-such-user');

export function createAuthRoutes(deps: AuthDeps): Router {
  const router = Router();

  router.post('/login', (req, res) => {
    const { email, password } = (req.body ?? {}) as { email?: unknown; password?: unknown };
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Ingrese correo y contrasena' });
      return;
    }
    const user = deps.users.findByEmail(email);
    const valid = verifyPassword(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
    if (!user || !valid) {
      res.status(401).json({ error: 'Correo o contrasena incorrectos' });
      return;
    }
    const session = deps.sessions.create(user.id);
    const token = deps.signer.sign({ sid: session.id, exp: deps.clock() + SESSION_TTL_MS });
    const body: LoginResponse = { token, user: { id: user.id, name: user.name, role: user.role } };
    res.json(body);
  });

  router.post('/logout', requireSession, (req, res) => {
    if (req.sessionId) deps.sessions.destroy(req.sessionId);
    res.status(204).end();
  });

  router.get('/me', requireSession, (req, res) => {
    res.json(req.user);
  });

  return router;
}
