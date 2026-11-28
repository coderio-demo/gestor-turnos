import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth-context';
import { ROLE_LABELS } from '../format';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  if (!user) return null;
  const listLabel = user.role === 'patient' ? 'Mis turnos' : 'Turnos';

  return (
    <div className="shell">
      <header className="topbar">
        <strong>Gestor de turnos</strong>
        <nav>
          <NavLink to="/turnos">{listLabel}</NavLink>
          {user.role === 'doctor' && <NavLink to="/agenda">Mi agenda</NavLink>}
        </nav>
        <span className="who">
          {user.name} ({ROLE_LABELS[user.role]})
        </span>
        <button type="button" className="link" onClick={() => void logout()}>
          Cerrar sesion
        </button>
      </header>
      <main>{children}</main>
    </div>
  );
}
