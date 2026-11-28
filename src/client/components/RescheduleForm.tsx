import { useEffect, useState, type FormEvent } from 'react';
import type { AppointmentView } from '../../shared/types';
import { api } from '../api';
import { formatTime } from '../format';

interface Props {
  appointment: AppointmentView;
  onDone(updated: AppointmentView): void;
}

export function RescheduleForm({ appointment, onDone }: Props) {
  const [date, setDate] = useState(appointment.startsAt.slice(0, 10));
  const [slots, setSlots] = useState<string[]>([]);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .slots(appointment.doctorId, date)
      .then((result) => {
        if (!active) return;
        setSlots(result);
        setSelected(result[0] ?? '');
      })
      .catch((err: Error) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [appointment.doctorId, date]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      onDone(await api.reschedule(appointment.id, selected));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="card">
      <h3>Reprogramar turno</h3>
      <label>
        Nueva fecha
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </label>
      <label>
        Horario disponible
        <select value={selected} onChange={(event) => setSelected(event.target.value)}>
          {slots.length === 0 && <option value="">Sin horarios libres</option>}
          {slots.map((slot) => (
            <option key={slot} value={slot}>
              {formatTime(slot)}
            </option>
          ))}
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={!selected}>
        Confirmar nuevo horario
      </button>
    </form>
  );
}
