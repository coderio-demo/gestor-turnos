import { Link } from 'react-router-dom';
import type { AppointmentView } from '../../shared/types';
import { formatDateTime } from '../format';
import { StatusBadge } from './StatusBadge';

interface Props {
  appointments: AppointmentView[];
  showPatient: boolean;
}

export function AppointmentTable({ appointments, showPatient }: Props) {
  if (appointments.length === 0) return <p className="muted">No hay turnos para mostrar.</p>;
  return (
    <table>
      <thead>
        <tr>
          <th>Fecha y hora</th>
          {showPatient && <th>Paciente</th>}
          <th>Medico</th>
          <th>Motivo</th>
          <th>Estado</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {appointments.map((item) => (
          <tr key={item.id}>
            <td>{formatDateTime(item.startsAt)}</td>
            {showPatient && <td>{item.patientName}</td>}
            <td>{item.doctorName}</td>
            <td>{item.reason}</td>
            <td>
              <StatusBadge status={item.status} />
            </td>
            <td>
              <Link to={`/turnos/${item.id}`}>Ver detalle</Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
