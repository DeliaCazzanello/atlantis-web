import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

const renderAt = (path, session) => {
  sessionStorage.clear();
  if (session) sessionStorage.setItem('atlantis.session', JSON.stringify(session));
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
};

test('sin sesión redirige al login', () => {
  renderAt('/prospectos');
  expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
});

test('un cliente no puede entrar al módulo del asesor', async () => {
  renderAt('/prospectos', { role: 'cliente', name: 'Jennifer Bloom' });
  expect(await screen.findByText('Inmuebles disponibles (15)')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Hola, Jennifer Bloom' })).toBeInTheDocument();
  expect(screen.queryByText('Prospectos Priorizados')).toBeNull();
});

test('el asesor ve sus prospectos y una pestaña inválida vuelve a recomendaciones', async () => {
  renderAt('/prospectos/jennifer-bloom/xyz', { role: 'asesor', name: 'Liobel Henríquez' });
  expect(await screen.findByRole('tab', { name: /Recomendaciones/ })).toHaveAttribute('aria-selected', 'true');
});
