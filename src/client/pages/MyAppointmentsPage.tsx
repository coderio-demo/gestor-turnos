import { useEffect, useState } from 'react';
import type { AppointmentView } from '../../shared/types';
import { api } from '../api';
import { useAuth } from '../auth-context';
import { AppointmentTable } from '../components/AppointmentTable';

export function MyAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<AppointmentView[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listAppointments()
      .then(setAppointments)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!appointments) return <p className="muted">Cargando turnos...</p>;

  return (
    <section>
      <h1>{user?.role === 'patient' ? 'Mis turnos' : 'Turnos de la clinica'}</h1>
      <AppointmentTable appointments={appointments} showPatient={user?.role !== 'patient'} />
    </section>
  );
}
