import { Router, type Request, type Response } from 'express';
import { authorize, requireSession } from '../auth/middleware';
import { AppointmentError, type AppointmentService } from './service';
import { ownsAppointment } from './rules';

function parseId(req: Request): number | null {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function fail(res: Response, error: unknown): void {
  if (error instanceof AppointmentError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  throw error;
}

export function createAppointmentRoutes(service: AppointmentService): Router {
  const router = Router();
  router.use(requireSession);

  router.get('/', authorize('appointments:list'), (req, res) => {
    res.json(service.listFor(req.user!));
  });

  router.get('/:id', authorize('appointments:read'), (req, res) => {
    const id = parseId(req);
    const appointment = id === null ? undefined : service.get(id);
    if (!appointment) {
      res.status(404).json({ error: 'El turno no existe' });
      return;
    }
    res.json(appointment);
  });

  router.patch('/:id', authorize('appointments:reschedule'), (req, res) => {
    const id = parseId(req);
    if (id === null) {
      res.status(404).json({ error: 'El turno no existe' });
      return;
    }
    try {
      res.json(service.reschedule(id, (req.body as { startsAt?: unknown } | undefined)?.startsAt));
    } catch (error) {
      fail(res, error);
    }
  });

  router.post('/:id/cancel', authorize('appointments:cancel'), (req, res) => {
    const id = parseId(req);
    const appointment = id === null ? undefined : service.raw(id);
    if (!appointment) {
      res.status(404).json({ error: 'El turno no existe' });
      return;
    }
    if (!ownsAppointment(req.user!, appointment)) {
      res.status(403).json({ error: 'No tiene permiso para realizar esta accion' });
      return;
    }
    try {
      res.json(service.cancel(appointment.id));
    } catch (error) {
      fail(res, error);
    }
  });

  return router;
}
