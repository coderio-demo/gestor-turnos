import type { Appointment } from '../../shared/types';

function appointment(
  id: number,
  patientId: string,
  doctorId: string,
  startsAt: string,
  reason: string,
  status: Appointment['status'] = 'scheduled',
): Appointment {
  return { id, patientId, doctorId, startsAt, durationMinutes: 30, reason, status };
}

export function buildSeedAppointments(): Appointment[] {
  return [
    appointment(1, 'pat-1', 'doc-1', '2031-03-10T09:00:00.000Z', 'Control anual'),
    appointment(2, 'pat-1', 'doc-2', '2031-03-11T10:30:00.000Z', 'Consulta dermatologica'),
    appointment(3, 'pat-2', 'doc-1', '2031-03-10T10:00:00.000Z', 'Dolor lumbar'),
    appointment(4, 'pat-2', 'doc-1', '2031-03-10T11:00:00.000Z', 'Resultados de analisis'),
    appointment(5, 'pat-3', 'doc-2', '2031-03-11T09:00:00.000Z', 'Control de presion'),
    appointment(6, 'pat-3', 'doc-1', '2031-03-12T15:00:00.000Z', 'Vacunacion antigripal'),
    appointment(7, 'pat-1', 'doc-1', '2031-03-12T09:30:00.000Z', 'Seguimiento de tratamiento'),
    appointment(8, 'pat-2', 'doc-2', '2031-03-12T11:30:00.000Z', 'Consulta de nutricion'),
    appointment(9, 'pat-3', 'doc-1', '2031-03-10T09:30:00.000Z', 'Certificado de aptitud', 'cancelled'),
    appointment(10, 'pat-1', 'doc-1', '2026-10-20T09:00:00.000Z', 'Examen de rutina', 'completed'),
  ];
}
