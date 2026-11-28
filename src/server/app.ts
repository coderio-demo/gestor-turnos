import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { createAppointmentRoutes } from './appointments/routes';
import { createAuthenticate } from './auth/middleware';
import { createAuthRoutes } from './auth/routes';
import type { AppContext } from './context';
import { createDoctorRoutes } from './doctors/routes';

export function createApp(context: AppContext): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());
  app.use('/api', createAuthenticate(context.auth));
  app.use('/api/auth', createAuthRoutes(context.auth));
  app.use('/api/appointments', createAppointmentRoutes(context.appointments));
  app.use('/api/doctors', createDoctorRoutes(context.appointments, context.auth.users));
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Recurso no encontrado' });
  });
  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  });
  return app;
}
