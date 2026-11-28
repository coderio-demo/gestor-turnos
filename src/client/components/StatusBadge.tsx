import type { AppointmentStatus } from '../../shared/types';
import { STATUS_LABELS } from '../format';

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>;
}
