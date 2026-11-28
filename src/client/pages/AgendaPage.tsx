import { useEffect, useState } from 'react';
import type { AppointmentView } from '../../shared/types';
import { api } from '../api';
import { useAuth } from '../auth-context';
import { AppointmentTable } from '../components/AppointmentTable';

export function AgendaPage() {
  const { user } = useAuth();
  const [date, setDate] = useState('2031-03-10');
  const [items, setItems] = useState<AppointmentView[]>([]);
  const [error, setError] = useState<string | null>(null);
  const doctorId = user?.id ?? '';

  useEffect(() => {
    setError(null);
    api
      .agenda(doctorId, date)
      .then(setItems)
      .catch((err: Error) => setError(err.message));
  }, [doctorId, date]);

  return (
    <section>
      <h1>Mi agenda</h1>
      <label>
        Dia
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </label>
      {error ? <p className="error">{error}</p> : <AppointmentTable appointments={items} showPatient />}
    </section>
  );
}
