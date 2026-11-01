import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProspectsPage from './pages/ProspectsPage';
import ProspectProfilePage from './pages/ProspectProfilePage';
import AdvisorProfilePage from './pages/AdvisorProfilePage';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import AdvisorsPage from './pages/AdvisorsPage';
import PropertyPage from './pages/PropertyPage';
import ProspectPropertyPage from './pages/ProspectPropertyPage';
import AdvisorPage from './pages/AdvisorPage';
import ClientProfilePage from './pages/ClientProfilePage';
import PreferencesPage from './pages/PreferencesPage';
import EditProfilePage from './pages/EditProfilePage';
import { HOME } from './lib';
import { getCachedUser, getSession, logout, onSignOut, rememberUser } from './services/auth';

const NAV = {
  asesor: [
    { label: 'Mis inmuebles', to: '/mis-inmuebles' },
    { label: 'Prospectos', to: '/prospectos' },
  ],
  cliente: [
    { label: 'Inicio', to: '/inicio' },
    { label: 'Inmuebles', to: '/inmuebles' },
    { label: 'Asesores', to: '/asesores' },
  ],
};

const PROFILE = { asesor: '/mis-inmuebles', cliente: '/perfil' };

// Solo oculta pantallas; los permisos reales deben aplicarse en Supabase (RLS).
function RequireRole({ user, role, children }) {
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />;
  return children;
}

export default function App() {
  // undefined = aún verificando la sesión guardada; null = sin sesión.
  // Con un usuario guardado de la sesión anterior se muestra su módulo de inmediato y se confirma en segundo plano.
  const [user, setUser] = useState(() => getCachedUser() ?? undefined);

  useEffect(() => {
    getSession().then(
      setUser,
      // Sin conexión no se expulsa a quien ya tenía sesión: sigue con el usuario guardado.
      () => setUser((current) => current ?? null),
    );
    return onSignOut(() => setUser(null));
  }, []);

  // Tras editar el perfil: la app y el usuario guardado usan el nombre nuevo.
  function handleUserChange(next) {
    rememberUser(next);
    setUser(next);
  }

  async function handleLogout() {
    await logout();
    setUser(null);
  }

  if (user === undefined) return <p className="o-muted c-app__loading" role="status">Verificando sesión…</p>;

  const roleLayout = (role, layoutProps) => (
    <RequireRole user={user} role={role}>
      <Layout links={NAV[role]} profileTo={PROFILE[role]} onLogout={handleLogout} {...layoutProps} />
    </RequireRole>
  );

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={HOME[user.role]} replace /> : <LoginPage onLogin={setUser} />}
      />
      <Route
        path="/registro"
        element={user ? <Navigate to={HOME[user.role]} replace /> : <RegisterPage onLogin={setUser} />}
      />

      <Route element={roleLayout('asesor', { bleed: true })}>
        <Route path="/prospectos" element={<ProspectsPage />} />
        <Route path="/prospectos/:id" element={<Navigate to="recomendaciones" replace />} />
        <Route path="/prospectos/:id/:tab" element={<ProspectProfilePage />} />
        <Route path="/prospectos/:prospectId/inmuebles/:id" element={<ProspectPropertyPage />} />
        <Route path="/mis-inmuebles" element={<AdvisorProfilePage user={user} />} />
        <Route path="/mis-inmuebles/:id" element={<PropertyPage listPath="/mis-inmuebles" listLabel="Mis Inmuebles" clientView={false} />} />
        <Route path="/mis-inmuebles/editar" element={<EditProfilePage user={user} onUserChange={handleUserChange} profilePath="/mis-inmuebles" />} />
      </Route>

      <Route element={roleLayout('cliente', { bleed: true })}>
        <Route path="/inicio" element={<HomePage />} />
        <Route path="/inmuebles" element={<CatalogPage user={user} />} />
        <Route path="/asesores" element={<AdvisorsPage />} />
        <Route path="/inmuebles/:id" element={<PropertyPage />} />
        <Route path="/asesores/:id" element={<AdvisorPage />} />
        <Route path="/perfil" element={<ClientProfilePage user={user} />} />
        <Route path="/perfil/preferencias" element={<PreferencesPage user={user} />} />
        <Route path="/perfil/editar" element={<EditProfilePage user={user} onUserChange={handleUserChange} profilePath="/perfil" />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? HOME[user.role] : '/login'} replace />} />
    </Routes>
  );
}
