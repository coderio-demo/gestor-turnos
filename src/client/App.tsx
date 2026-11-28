import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth-context';
import { Layout } from './components/Layout';
import { AgendaPage } from './pages/AgendaPage';
import { AppointmentPage } from './pages/AppointmentPage';
import { LoginPage } from './pages/LoginPage';
import { MyAppointmentsPage } from './pages/MyAppointmentsPage';

export function App() {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Cargando...</p>;
  if (!user) return <LoginPage />;

  return (
    <Layout>
      <Routes>
        <Route path="/turnos" element={<MyAppointmentsPage />} />
        <Route path="/turnos/:id" element={<AppointmentPage />} />
        {user.role === 'doctor' && <Route path="/agenda" element={<AgendaPage />} />}
        <Route path="*" element={<Navigate to="/turnos" replace />} />
      </Routes>
    </Layout>
  );
}
