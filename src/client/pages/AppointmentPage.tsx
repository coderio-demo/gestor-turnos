import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { AppointmentView, PublicUser } from '../../shared/types';
import { api } from '../api';
import { useAuth } from '../auth-context';
import { StatusBadge } from '../components/StatusBadge';
import { RescheduleForm } from '../components/RescheduleForm';
import { formatDateTime } from '../format';

function canManage(user: PublicUser, appointment: AppointmentView): boolean {
  if (appointment.status !== 'scheduled') return false;
  if (user.role === 'patient') return appointment.patientId === user.id;
  if (user.role === 'doctor') return appointment.doctorId === user.id;
  return user.role === 'receptionist';
}

export function AppointmentPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [appointment, setAppointment] = useState<AppointmentView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    api
      .getAppointment(Number(id))
      .then(setAppointment)
      .catch((err: Error) => setError(err.message));
  }, [id]);

  async function cancel() {
    if (!appointment || !window.confirm('Desea cancelar este turno?')) return;
    try {
      setAppointment(await api.cancel(appointment.id));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!appointment || !user) return <p className="muted">Cargando turno...</p>;

  return (
    <section>
      <Link to="/turnos">Volver al listado</Link>
      <h1>Turno #{appointment.id}</h1>
      <dl className="card">
        <dt>Fecha y hora</dt>
        <dd>{formatDateTime(appointment.startsAt)}</dd>
        <dt>Paciente</dt>
        <dd>{appointment.patientName}</dd>
        <dt>Medico</dt>
        <dd>{appointment.doctorName}</dd>
        <dt>Motivo</dt>
        <dd>{appointment.reason}</dd>
        <dt>Estado</dt>
        <dd>
          <StatusBadge status={appointment.status} />
        </dd>
      </dl>
      {canManage(user, appointment) && (
        <div className="actions">
          <button type="button" onClick={() => setEditing((value) => !value)}>
            Reprogramar
          </button>
          <button type="button" className="danger" onClick={() => void cancel()}>
            Cancelar turno
          </button>
        </div>
      )}
      {editing && (
        <RescheduleForm
          appointment={appointment}
          onDone={(updated) => {
            setAppointment(updated);
            setEditing(false);
          }}
        />
      )}
    </section>
  );
}
