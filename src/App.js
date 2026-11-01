import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import ProspectsPage from './pages/ProspectsPage';
import ProspectProfilePage from './pages/ProspectProfilePage';
import AdvisorProfilePage from './pages/AdvisorProfilePage';
import ClientHomePage from './pages/ClientHomePage';
import { HOME } from './lib';
import { getSession, logout } from './services/auth';

const NAV = {
  asesor: [
    { label: 'Mis inmuebles', to: '/mis-inmuebles' },
    { label: 'Prospectos', to: '/prospectos' },
  ],
  cliente: [{ label: 'Inmuebles', to: '/inmuebles' }],
};

// Solo oculta pantallas; los permisos reales deben aplicarse en Supabase (RLS).
function RequireRole({ user, role, children }) {
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(getSession);

  function handleLogout() {
    logout();
    setUser(null);
  }

  const roleLayout = (role) => (
    <RequireRole user={user} role={role}>
      <Layout links={NAV[role]} onLogout={handleLogout} />
    </RequireRole>
  );

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={HOME[user.role]} replace /> : <LoginPage onLogin={setUser} />}
      />

      <Route element={roleLayout('asesor')}>
        <Route path="/prospectos" element={<ProspectsPage />} />
        <Route path="/prospectos/:id" element={<Navigate to="recomendaciones" replace />} />
        <Route path="/prospectos/:id/:tab" element={<ProspectProfilePage />} />
        <Route path="/mis-inmuebles" element={<AdvisorProfilePage />} />
      </Route>

      <Route element={roleLayout('cliente')}>
        <Route path="/inmuebles" element={<ClientHomePage user={user} />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? HOME[user.role] : '/login'} replace />} />
    </Routes>
  );
}
