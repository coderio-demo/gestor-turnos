import { Router } from 'express';
import type { DoctorSummary } from '../../shared/types';
import { authorize, requireSession } from '../auth/middleware';
import type { AppointmentService } from '../appointments/service';
import type { UserStore } from '../users/store';

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function createDoctorRoutes(service: AppointmentService, users: UserStore): Router {
  const router = Router();
  router.use(requireSession);

  router.get('/', (_req, res) => {
    const doctors: DoctorSummary[] = users
      .all()
      .filter((user) => user.role === 'doctor')
      .map((user) => ({ id: user.id, name: user.name }));
    res.json(doctors);
  });

  router.get('/:id/slots', (req, res) => {
    const day = String(req.query.date ?? '');
    if (!DAY_PATTERN.test(day)) {
      res.status(400).json({ error: 'La fecha no es valida' });
      return;
    }
    res.json(service.slots(String(req.params.id), day));
  });

  router.get('/:id/agenda', authorize('agenda:read'), (req, res) => {
    const day = String(req.query.date ?? '');
    if (!DAY_PATTERN.test(day)) {
      res.status(400).json({ error: 'La fecha no es valida' });
      return;
    }
    const doctorId = String(req.params.id);
    if (req.user?.role === 'doctor' && req.user.id !== doctorId) {
      res.status(403).json({ error: 'No tiene permiso para realizar esta accion' });
      return;
    }
    res.json(service.agenda(doctorId, day));
  });

  return router;
}
