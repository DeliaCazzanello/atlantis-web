import { cleanup, fireEvent, render, screen, waitFor, waitForElementToBeRemoved, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { changePassword, getCachedUser, getSession, login, logout, register, rememberUser, setPassword } from './services/auth';
import { getMyProfile, removeMyPhoto, requestEmailChange, updateMyPhoto, updateMyProfile } from './services/users';
import { getPreferences, savePreferences } from './services/preferences';
import { addFavorite, getFavoriteIds, getSavedProperties, removeFavorite } from './services/favorites';
import { createProperty, deactivateProperty, updateProperty } from './services/propertyActions';
import { changeRole, getAllProperties, getUsers, inviteUser, registerClient, setPropertyActive, updateProperty as updatePanelProperty } from './panel/services';
import { PROPERTIES } from './data/mock';

// El servicio real habla con Supabase; aquí se simula la sesión.
jest.mock('./services/auth', () => ({
  getCachedUser: jest.fn(),
  rememberUser: jest.fn(),
  changePassword: jest.fn(),
  getSession: jest.fn(),
  login: jest.fn(),
  register: jest.fn(),
  logout: jest.fn(),
  setPassword: jest.fn(),
  onSignOut: () => () => {},
}));

jest.mock('./panel/services', () => ({
  ROLE_LABELS: { 1: 'Cliente', 2: 'Asesor', 3: 'Gestor', 4: 'CEO' },
  getUsers: jest.fn(), getAllProperties: jest.fn(), setPropertyActive: jest.fn(), updateProperty: jest.fn(),
  registerClient: jest.fn(), searchClients: jest.fn(), getLocations: async () => [], getComparables: async () => [],
  inviteUser: jest.fn(), changeRole: jest.fn(), deleteUser: jest.fn(), setUserActive: jest.fn(),
}));
jest.mock('./services/users', () => ({
  getMyProfile: jest.fn(), updateMyProfile: jest.fn(), requestEmailChange: jest.fn(), updateMyPhoto: jest.fn(), removeMyPhoto: jest.fn(),
}));
jest.mock('./services/preferences', () => ({ getPreferences: jest.fn(), savePreferences: jest.fn() }));

// Lo que devuelve el filtrado colaborativo (inmuebles similares); vacío salvo que una prueba lo llene.
const mockSimilar = { list: [] };
// El catálogo real viene de Supabase; las pruebas usan los datos de prueba con la misma forma.
jest.mock('./services/properties', () => {
  const { PROPERTIES } = require('./data/mock');
  const { filterProperties } = require('./lib');
  return {
    getProperties: async ({ limit } = {}) => PROPERTIES.slice(0, limit),
    getProperty: async (id) => PROPERTIES.find((p) => p.id === id) ?? null,
    searchProperties: async (filters) => filterProperties(PROPERTIES, filters),
    getAdvisorProfile: async () => ({ properties: PROPERTIES }),
    getZones: async () => ['Alta Vista', 'Terrazas del Caroní', 'Villa Bolivia'],
    getSimilarProperties: async () => mockSimilar.list,
  };
});
jest.mock('./services/advisors', () => {
  const { ADVISORS, PROPERTIES } = require('./data/mock');
  return {
    getAdvisors: async ({ limit } = {}) => ADVISORS.slice(0, limit),
    getAdvisor: async (id) => {
      const advisor = ADVISORS.find((a) => a.id === id);
      return advisor ? { ...advisor, properties: PROPERTIES.filter((p) => p.advisorId === id) } : null;
    },
  };
});

jest.mock('./services/favorites', () => ({
  getFavoriteIds: jest.fn(), getSavedProperties: jest.fn(), addFavorite: jest.fn(), removeFavorite: jest.fn(),
}));

jest.mock('./services/searches', () => ({ saveSearch: async () => {} }));

jest.mock('./services/prospects', () => {
  const { PROPERTIES } = require('./data/mock');
  const { buildProspect } = require('./lib');
  const jennifer = buildProspect(
    { id: 'jennifer-bloom', name: 'Jennifer Bloom', email: 'jen@x.com', phone: '+58 414 1112233', photo: '/img/contact.jpg' },
    {
      prefs: { type: 'Casa', zone: 'Alta Vista', rooms: 3, baths: 2, budget: [100000, 1000000] },
      favoriteIds: PROPERTIES.slice(0, 7).map((p) => p.id),
      searches: [{ id: 'h1', date: '15 nov 2026', time: '10:40', filters: { type: 'Casa', zone: 'Alta Vista', rooms: 3, baths: 2, budget: [null, null] } }],
    },
    PROPERTIES,
  );
  return {
    getProspects: async () => [jennifer],
    getProspectProfile: async (advisorId, id) => (id === jennifer.id ? jennifer : null),
  };
});

jest.mock('./services/propertyActions', () => ({ createProperty: jest.fn(), updateProperty: jest.fn(), deactivateProperty: jest.fn() }));

const PREFS = { type: 'Apartamento', zone: 'Alta Vista', rooms: 3, baths: 2, budget: [100000, 1000000] };

// CRA reinicia los mocks antes de cada prueba; por defecto el cliente aún no tiene preferencias.
beforeEach(() => {
  getPreferences.mockResolvedValue(null);
  // Por defecto el cliente tiene guardados los primeros 7 inmuebles.
  getFavoriteIds.mockResolvedValue(PROPERTIES.slice(0, 7).map((p) => p.id));
  getSavedProperties.mockResolvedValue(PROPERTIES.slice(0, 7));
  addFavorite.mockResolvedValue();
  createProperty.mockResolvedValue();
  updateProperty.mockResolvedValue();
  deactivateProperty.mockResolvedValue();
  removeFavorite.mockResolvedValue();
});

// Confirma en el diálogo "¿Seguro…?" de encima.
const confirm = (name) => fireEvent.click(within(screen.getAllByRole('dialog').at(-1)).getByRole('button', { name }));

// Renderiza la app con la sesión dada y espera a que termine de verificarla.
const renderAt = async (path, session = null) => {
  getSession.mockResolvedValue(session);
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
  await waitForElementToBeRemoved(() => screen.queryByText('Verificando sesión…'));
};

test('sin sesión redirige al login', async () => {
  await renderAt('/prospectos');
  expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
});

test('el inicio es público: el visitante lo ve con "Regístrate ahora" y sin marcadores; el asesor va a su módulo', async () => {
  await renderAt('/inicio');
  expect(await screen.findByRole('heading', { name: 'Encuentra tu inmueble deseado' })).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: 'Regístrate ahora' }).length).toBeGreaterThan(0);
  expect(screen.queryByRole('button', { name: 'Guardar' })).toBeNull();
  cleanup();
  await renderAt('/inicio', { id: 'a1', role: 'asesor', name: 'Ana Asesora' });
  expect(await screen.findByText('Prospectos Priorizados')).toBeInTheDocument();
});

test('un cliente no puede entrar al módulo del asesor', async () => {
  await renderAt('/prospectos', { role: 'cliente', name: 'Jennifer Bloom' });
  expect(await screen.findByRole('heading', { name: 'Liobel Henríquez', level: 3 })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Tu próximo gran paso/ })).toBeInTheDocument();
  expect(screen.queryByText('Prospectos Priorizados')).toBeNull();
});

test('un inmueble en venta y alquiler muestra ambas etiquetas y precios', async () => {
  await renderAt('/inicio', { role: 'cliente', name: 'Jennifer Bloom' });
  const cards = await screen.findAllByRole('article');
  const dual = cards.find((c) => within(c).queryByText('En Venta') && within(c).queryByText('Alquiler'));
  expect(within(dual).getByText('$100.000')).toBeInTheDocument();
  expect(within(dual).getByText('$500')).toBeInTheDocument();
});

const TEAM = [
  { id: 'u1', nombre: 'Ana Asesora', correo: 'ana@a.com', telefono: null, rol: 2, activo: true },
  { id: 'u2', nombre: 'Gina Gestora', correo: 'gina@a.com', telefono: null, rol: 3, activo: true },
  { id: 'u3', nombre: 'Cesar Ceo', correo: 'cesar@a.com', telefono: null, rol: 4, activo: true },
];
const HOUSE = {
  id: 7, id_asesor: 'u1', titulo: 'Casa en Alta Vista', tipo: 'Casa', ubicacion: 'Alta Vista', metros_cuadrados: 120, habitaciones: 3, 'baños': 2,
  activo: true, foto: '/img/house.jpg', inmueble_modalidad: [{ id: 1, tipo_operacion: 'venta', precio: 100000, estado_comercial: 'Disponible' }],
};

test('el gestor ve el dashboard con sus cifras y no entra al módulo del asesor', async () => {
  getUsers.mockResolvedValue(TEAM);
  getAllProperties.mockResolvedValue([HOUSE]);
  await renderAt('/gestor', { id: 'u2', role: 'gestor', name: 'Gina Gestora' });
  expect(await screen.findByText('Total usuarios')).toBeInTheDocument();
  expect(within(screen.getAllByRole('article')[1]).getByText('1')).toBeInTheDocument(); // Asesores activos
  cleanup();
  await renderAt('/prospectos', { id: 'u2', role: 'gestor', name: 'Gina Gestora' });
  expect(await screen.findByText('Total usuarios')).toBeInTheDocument();
});

test('el gestor consulta los perfiles pero no puede agregar ni modificar', async () => {
  getUsers.mockResolvedValue(TEAM);
  await renderAt('/gestor/perfiles', { id: 'u2', role: 'gestor', name: 'Gina Gestora' });
  fireEvent.click(await screen.findByRole('button', { name: 'Opciones de Ana Asesora' }));
  expect(screen.getByRole('menuitem', { name: 'Ver perfil' })).toBeInTheDocument();
  expect(screen.queryByRole('menuitem', { name: 'Cambiar rol' })).toBeNull();
  expect(screen.queryByRole('button', { name: /Registrar usuario/ })).toBeNull();
});

test('el gestor elimina un inmueble del inventario global tras confirmar', async () => {
  getUsers.mockResolvedValue(TEAM);
  getAllProperties.mockResolvedValue([HOUSE]);
  setPropertyActive.mockResolvedValue();
  await renderAt('/gestor/inmuebles', { id: 'u2', role: 'gestor', name: 'Gina Gestora' });
  fireEvent.click(await screen.findByRole('button', { name: 'Opciones de Casa en Alta Vista' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Eliminar' }));
  confirm('Eliminar inmueble');
  expect(await screen.findByText('"Casa en Alta Vista" se eliminó y ya no aparece en el catálogo.')).toBeInTheDocument();
  expect(setPropertyActive).toHaveBeenCalledWith(HOUSE, false);
});

test('el CEO invita usuarios, cambia roles y no elimina a otro CEO', async () => {
  getUsers.mockResolvedValue(TEAM);
  inviteUser.mockResolvedValue();
  changeRole.mockResolvedValue();
  await renderAt('/gestor/perfiles', { id: 'u3', role: 'ceo', name: 'Cesar Ceo' });

  fireEvent.click(await screen.findByRole('button', { name: /Registrar usuario/ }));
  const form = within(screen.getByRole('dialog'));
  fireEvent.change(form.getByLabelText('Nombre completo'), { target: { value: 'Nuevo Asesor' } });
  fireEvent.change(form.getByLabelText('Correo electrónico'), { target: { value: 'Nuevo@A.com' } });
  fireEvent.click(form.getByRole('button', { name: 'Enviar invitación' }));
  confirm('Enviar invitación');
  expect(await screen.findByText('Se envió la invitación a nuevo@a.com.')).toBeInTheDocument();
  expect(inviteUser).toHaveBeenCalledWith({ nombre: 'Nuevo Asesor', correo: 'nuevo@a.com', telefono: '', rol: 2 });

  fireEvent.click(screen.getByRole('button', { name: 'Opciones de Ana Asesora' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Cambiar rol' }));
  fireEvent.change(within(screen.getByRole('dialog')).getByLabelText('Rol'), { target: { value: '3' } });
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cambiar rol' }));
  confirm('Cambiar rol');
  expect(await screen.findByText('Ana Asesora ahora es gestor.')).toBeInTheDocument();
  expect(changeRole).toHaveBeenCalledWith('u1', 3);

  expect(screen.queryByRole('button', { name: 'Opciones de Cesar Ceo' })).toBeNull(); // el propio perfil no se toca
  fireEvent.click(screen.getByRole('button', { name: 'Opciones de Gina Gestora' }));
  expect(screen.getByRole('menuitem', { name: 'Eliminar perfil' })).toBeInTheDocument();
});

test('un asesor no entra al módulo del gestor', async () => {
  await renderAt('/gestor', { id: 'a1', role: 'asesor', name: 'Ana Asesora' });
  expect(await screen.findByText('Prospectos Priorizados')).toBeInTheDocument();
});

test('el asesor ve sus prospectos y una pestaña inválida vuelve a recomendaciones', async () => {
  await renderAt('/prospectos/jennifer-bloom/xyz', { role: 'asesor', name: 'Liobel Henríquez' });
  expect(await screen.findByRole('tab', { name: /Recomendaciones/ })).toHaveAttribute('aria-selected', 'true');
});

test('el catálogo muestra las preferencias del cliente como etiquetas', async () => {
  getPreferences.mockResolvedValue(PREFS);
  await renderAt('/inmuebles', { role: 'cliente', name: 'Jennifer Bloom' });
  expect(screen.getByRole('heading', { name: 'Busca nuevos inmuebles' })).toBeInTheDocument();
  const chips = await screen.findByRole('list', { name: 'Tus preferencias' });
  expect(within(chips).getByText('Máx. $1.000.000')).toBeInTheDocument();
});

test('buscar desde el inicio muestra los resultados filtrados en el catálogo', async () => {
  await renderAt('/inicio', { role: 'cliente', name: 'Jennifer Bloom' });
  fireEvent.change(screen.getByLabelText('Propiedad'), { target: { value: 'Casa' } });
  fireEvent.change(screen.getByLabelText('Zona'), { target: { value: 'Alta Vista' } });
  fireEvent.change(screen.getByLabelText('Habitaciones'), { target: { value: '3' } });
  fireEvent.change(screen.getByLabelText('Baños'), { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: /Buscar/ }));
  const results = (await screen.findByRole('heading', { name: 'Resultados de búsqueda' })).closest('section');
  expect(within(results).getByRole('list', { name: 'Filtros aplicados' })).toHaveTextContent('CasaAlta Vista3+ Hab.2+ Baños');
  const cards = await within(results).findAllByRole('article');
  cards.forEach((c) => expect(c).toHaveTextContent('Alta Vista'));
});

test('la tarjeta abre el detalle y "Volver" regresa a la búsqueda de origen', async () => {
  await renderAt('/inmuebles?tipo=Casa', { role: 'cliente', name: 'Jennifer Bloom' });
  const results = (await screen.findByRole('heading', { name: 'Resultados de búsqueda' })).closest('section');
  const [card] = await within(results).findAllByRole('article');
  fireEvent.click(within(card).getByText('Casa'));
  expect(await screen.findByRole('heading', { name: /^Casa en .+ en (Venta|Alquiler)/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Ver foto 1 de 4' })).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Ver foto 3 de 4' }));
  expect(screen.getByRole('button', { name: 'Ver foto 3 de 4' })).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(screen.getByRole('link', { name: 'Volver' }));
  expect(await screen.findByRole('list', { name: 'Filtros aplicados' })).toHaveTextContent('Casa');
});

test('"Volver" en preferencias regresa a la página desde la que se abrieron', async () => {
  await renderAt('/inmuebles', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  fireEvent.click(await screen.findByRole('link', { name: 'Editar preferencias' }));
  fireEvent.click(await screen.findByRole('link', { name: 'Volver' }));
  expect(await screen.findByRole('heading', { name: 'Recomendados para ti' })).toBeInTheDocument();
});

test('guardar preferencias abiertas desde Inmuebles regresa a Inmuebles con el aviso', async () => {
  savePreferences.mockResolvedValue({});
  await renderAt('/inmuebles', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  fireEvent.click(await screen.findByRole('link', { name: 'Editar preferencias' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Guardar preferencias' }));
  const dialog = screen.queryByRole('dialog'); // solo pide confirmar si ya había preferencias
  if (dialog) fireEvent.click(within(dialog).getByRole('button', { name: 'Guardar preferencias' }));
  expect(await screen.findByText('Tus preferencias se guardaron.')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Recomendados para ti' })).toBeInTheDocument();
});

test('el detalle sugiere lo que guardaron otros clientes que guardaron este inmueble', async () => {
  mockSimilar.list = PROPERTIES.slice(1, 3);
  await renderAt(`/inmuebles/${PROPERTIES[0].id}`, { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  const section = (await screen.findByRole('heading', { name: 'También te puede interesar' })).closest('section');
  expect(within(section).getAllByRole('article')).toHaveLength(2);
  mockSimilar.list = [];
});

test('sin coincidencias de otros clientes no aparece la sección de sugerencias', async () => {
  await renderAt(`/inmuebles/${PROPERTIES[0].id}`, { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  await screen.findByRole('heading', { name: /^.+ en .+ en (Venta|Alquiler)/ });
  expect(screen.queryByRole('heading', { name: 'También te puede interesar' })).toBeNull();
});

test('el catálogo del cliente muestra "Clientes como tú también guardaron" cuando hay coincidencias', async () => {
  mockSimilar.list = PROPERTIES.slice(1, 3);
  await renderAt('/inmuebles', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  const section = (await screen.findByRole('heading', { name: 'Clientes como tú también guardaron' })).closest('section');
  expect(within(section).getAllByRole('article')).toHaveLength(2);
  mockSimilar.list = [];
});

test('la zona es un buscador: sugiere las registradas y corrige tildes y mayúsculas al salir', async () => {
  await renderAt('/inmuebles', { role: 'cliente', name: 'Jennifer Bloom' });
  const zona = screen.getByLabelText('Zona');
  fireEvent.focus(zona);
  fireEvent.change(zona, { target: { value: 'caroni' } });
  expect(await screen.findByRole('option', { name: 'Terrazas del Caroní' })).toBeInTheDocument();
  expect(screen.queryByRole('option', { name: 'Alta Vista' })).toBeNull();
  fireEvent.change(zona, { target: { value: 'villa bolivia' } });
  fireEvent.blur(zona);
  expect(zona).toHaveValue('Villa Bolivia');
});

test('un inmueble inexistente muestra un aviso', async () => {
  await renderAt('/inmuebles/no-existe', { role: 'cliente', name: 'Jennifer Bloom' });
  expect(await screen.findByText(/no existe o ya no está disponible/)).toBeInTheDocument();
});

test('la página de asesores muestra el equipo completo', async () => {
  await renderAt('/asesores', { role: 'cliente', name: 'Jennifer Bloom' });
  expect(screen.getByRole('heading', { name: 'Nuestros asesores inmobiliarios' })).toBeInTheDocument();
  expect(await screen.findAllByRole('article')).toHaveLength(5);
});

test('la tarjeta de asesor abre su perfil con sus inmuebles y filtro por operación', async () => {
  await renderAt('/asesores', { role: 'cliente', name: 'Jennifer Bloom' });
  const [tile] = await screen.findAllByRole('article');
  fireEvent.click(within(tile).getByRole('heading'));
  expect(await screen.findByRole('heading', { name: 'Liobel Henríquez', level: 1 })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Inmuebles Publicados (3)' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: /Alquiler/ }));
  screen.getAllByRole('article').forEach((card) => expect(card).toHaveTextContent('/mes'));
  fireEvent.click(screen.getByRole('link', { name: /Volver/ }));
  expect(await screen.findByRole('heading', { name: 'Equipo de Profesionales' })).toBeInTheDocument();
});

test('el contacto de la tarjeta y "Ver Perfil" del detalle abren el perfil del asesor', async () => {
  await renderAt('/inmuebles/p2', { role: 'cliente', name: 'Jennifer Bloom' });
  fireEvent.click(await screen.findByRole('link', { name: 'Ver Perfil' }));
  expect(await screen.findByRole('heading', { name: 'María González', level: 1 })).toBeInTheDocument();
  const [card] = screen.getAllByRole('article');
  fireEvent.click(within(card).getByRole('link', { name: /María González/ }));
  expect(await screen.findByRole('heading', { name: 'María González', level: 1 })).toBeInTheDocument();
});

test('"Mi perfil" del navbar abre el perfil del cliente con preferencias y guardados', async () => {
  getMyProfile.mockResolvedValue({ name: 'Jennifer Bloom', email: 'jen@x.com', phone: '+58 414 1112233', whatsapp: null });
  getPreferences.mockResolvedValue(PREFS);
  await renderAt('/inicio', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  expect(screen.queryByText(/Regístrate ahora/i, { selector: 'header *' })).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: 'Mi perfil' }));
  expect(await screen.findByRole('heading', { name: 'Jennifer Bloom', level: 1 })).toBeInTheDocument();
  expect(screen.getByRole('list', { name: 'Mis preferencias' })).toHaveTextContent('3 Habitaciones');
  expect(screen.getByRole('heading', { name: 'Mis Inmuebles Guardados (7)' })).toBeInTheDocument();
});

test('el marcador guarda y quita un inmueble, y la lista de guardados lo refleja', async () => {
  getFavoriteIds.mockResolvedValue([]);
  getSavedProperties.mockResolvedValue([]);
  await renderAt('/inicio', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  const [first] = await screen.findAllByRole('button', { name: 'Guardar' });
  expect(first).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(first);
  expect(first).toHaveAttribute('aria-pressed', 'true');
  expect(addFavorite).toHaveBeenCalledWith('p1');
  fireEvent.click(first);
  expect(screen.getByRole('dialog', { name: 'Quitar de guardados' })).toHaveTextContent('¿Seguro que quieres quitar Casa en Alta Vista de tus inmuebles guardados?');
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }));
  expect(first).toHaveAttribute('aria-pressed', 'true');
  expect(removeFavorite).not.toHaveBeenCalled();
  fireEvent.click(first);
  confirm('Quitar de guardados');
  expect(first).toHaveAttribute('aria-pressed', 'false');
  expect(removeFavorite).toHaveBeenCalledWith('p1');
});

test('si la base falla al guardar, el marcador vuelve a su estado', async () => {
  getFavoriteIds.mockResolvedValue([]);
  addFavorite.mockRejectedValue(new Error('x'));
  await renderAt('/inicio', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  const [first] = await screen.findAllByRole('button', { name: 'Guardar' });
  fireEvent.click(first);
  await waitFor(() => expect(first).toHaveAttribute('aria-pressed', 'false'));
});

const CLIENTE = { id: 'u1', email: 'jen@x.com', role: 'cliente', name: 'Jennifer Bloom' };

test('iniciar sesión lleva al inicio del rol; un error de Supabase se muestra', async () => {
  await renderAt('/login');
  const authError = Object.assign(new Error('x'), { userMessage: 'Correo o contraseña incorrectos.' });
  login.mockRejectedValueOnce(authError).mockResolvedValueOnce(CLIENTE);
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'jen@x.com' } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'mala' } });
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.');
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
  expect(await screen.findByRole('heading', { name: /Tu próximo gran paso/ })).toBeInTheDocument();
});

test('el registro valida antes de enviar y avisa si hay que confirmar el correo', async () => {
  await renderAt('/login');
  fireEvent.click(screen.getByRole('link', { name: 'Registrarse' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Crear cuenta' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Nombre completo');
  expect(register).not.toHaveBeenCalled();

  const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fill('Nombre completo', 'Ana Rojas');
  fill('Correo electrónico', 'ana@x.com');
  fill('Contraseña', '123');
  fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  expect(screen.getByRole('alert')).toHaveTextContent('al menos 6 caracteres');

  register.mockResolvedValueOnce(null); // Supabase pide confirmar el correo
  fill('Contraseña', '123456');
  fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Te enviamos un correo a ana@x.com');
  // Sin teléfono (opcional); el registro de clientes no pide WhatsApp.
  expect(screen.queryByLabelText(/WhatsApp/)).toBeNull();
  expect(register).toHaveBeenCalledWith({ nombre: 'Ana Rojas', email: 'ana@x.com', telefono: '', password: '123456' });
});

test('mi perfil muestra los datos reales del usuario y estados vacíos si aún no tiene actividad', async () => {
  getMyProfile.mockResolvedValue({ name: 'Lucía Pérez', email: 'lucia@x.com', phone: '+58 414 0001122', whatsapp: null });
  getPreferences.mockResolvedValue(null);
  getFavoriteIds.mockResolvedValue([]);
  getSavedProperties.mockResolvedValue([]);
  await renderAt('/perfil', { id: 'u9', role: 'cliente', name: 'Lucía Pérez' });
  const card = (await screen.findByRole('heading', { name: 'Lucía Pérez', level: 1 })).closest('section');
  expect(card).toHaveTextContent('lucia@x.com');
  expect(card).toHaveTextContent('+58 414 0001122');
  expect(card).not.toHaveTextContent('WhatsApp'); // sin whatsapp no se muestra esa línea
  expect(getMyProfile).toHaveBeenCalledWith('u9');
  expect(await screen.findByText(/Aún no has configurado tus preferencias/)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Mis Inmuebles Guardados (0)' })).toBeInTheDocument();
});

test('editar preferencias valida el presupuesto, guarda y vuelve al perfil', async () => {
  getPreferences.mockResolvedValue(PREFS);
  getMyProfile.mockResolvedValue({ name: 'Jennifer Bloom', email: 'jen@x.com' });
  savePreferences.mockResolvedValue({});
  await renderAt('/perfil', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  fireEvent.click(await screen.findByRole('link', { name: 'Editar preferencias' }));

  expect(await screen.findByLabelText('Zona de interés')).toHaveValue('Alta Vista');
  expect(screen.getByLabelText('Presupuesto máximo')).toHaveValue('1.000.000');
  fireEvent.change(screen.getByLabelText('Zona de interés'), { target: { value: 'Castillito' } });
  fireEvent.change(screen.getByLabelText('Baños'), { target: { value: '' } });
  fireEvent.change(screen.getByLabelText('Presupuesto mínimo'), { target: { value: '$2.000.000' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar preferencias' }));
  expect(screen.getByRole('alert')).toHaveTextContent('mínimo no puede ser mayor');
  expect(savePreferences).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText('Presupuesto mínimo'), { target: { value: '150000' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar preferencias' }));
  expect(savePreferences).not.toHaveBeenCalled(); // antes pide confirmar
  confirm('Guardar preferencias');
  expect(await screen.findByText('Tus preferencias se guardaron.')).toBeInTheDocument();
  expect(savePreferences).toHaveBeenCalledWith('u1', {
    type: 'Apartamento', zone: 'Castillito', rooms: 3, baths: null, budget: [150000, 1000000],
  });
});

test('con un usuario guardado muestra su módulo al instante, sin esperar a Supabase', async () => {
  getCachedUser.mockReturnValue({ id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  getSession.mockReturnValue(new Promise(() => {})); // Supabase aún no responde
  render(<MemoryRouter initialEntries={['/inicio']}><App /></MemoryRouter>);
  expect(screen.queryByText('Verificando sesión…')).toBeNull();
  expect(screen.getByRole('heading', { name: /Tu próximo gran paso/ })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Mi perfil' })).toBeInTheDocument();
  await screen.findAllByRole('article'); // deja terminar la carga de las tarjetas
});

test('si Supabase dice que la sesión terminó, sale del módulo aunque hubiera usuario guardado', async () => {
  getCachedUser.mockReturnValue({ id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  getSession.mockResolvedValue(null);
  render(<MemoryRouter initialEntries={['/perfil/preferencias']}><App /></MemoryRouter>);
  expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
});

const ME = { name: 'Jennifer Bloom', email: 'jen@x.com', phone: '+58 414 1112233', whatsapp: null };

async function openEditProfile() {
  getMyProfile.mockResolvedValue(ME);
  await renderAt('/perfil', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  fireEvent.click(await screen.findByRole('link', { name: 'Editar perfil' }));
  return screen.findByLabelText('Nombre completo');
}

test('editar perfil guarda nombre y teléfono, pide confirmar el correo nuevo y vuelve con aviso', async () => {
  const order = [];
  requestEmailChange.mockImplementation(async () => { order.push('correo'); });
  updateMyProfile.mockImplementation(async (id, f) => { order.push('perfil'); return { ...ME, name: f.name.trim() }; });

  const name = await openEditProfile();
  expect(name).toHaveValue('Jennifer Bloom');
  expect(screen.getByLabelText('Teléfono (opcional)')).toHaveValue('+58 414 1112233');

  fireEvent.change(name, { target: { value: '  ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Escribe tu nombre.');

  fireEvent.change(name, { target: { value: 'Jennifer B. Rojas' } });
  fireEvent.change(screen.getByLabelText('Teléfono (opcional)'), { target: { value: '' } });
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'nuevo@x.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('Tu correo cambiará a nuevo@x.com');
  confirm('Guardar cambios');

  expect(await screen.findByRole('status')).toHaveTextContent('confirma el enlace que te enviamos a esa dirección y también el que llegó a tu correo actual');
  expect(order).toEqual(['correo', 'perfil']);
  expect(updateMyProfile).toHaveBeenCalledWith('u1', { name: 'Jennifer B. Rojas', phone: '', email: 'nuevo@x.com' });
  expect(rememberUser).toHaveBeenCalledWith(expect.objectContaining({ id: 'u1', name: 'Jennifer B. Rojas' }));
});

test('si el correo nuevo ya existe no se guarda nada y se muestra el motivo', async () => {
  requestEmailChange.mockRejectedValue(Object.assign(new Error('x'), { userMessage: 'Ese correo ya está registrado en otra cuenta.' }));
  await openEditProfile();
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'otro@x.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  confirm('Guardar cambios');
  expect(await screen.findByRole('alert')).toHaveTextContent('Ese correo ya está registrado');
  expect(updateMyProfile).not.toHaveBeenCalled();
});

test('sin cambiar el correo se confirma el guardado y no se pide cambio de correo', async () => {
  updateMyProfile.mockResolvedValue(ME);
  await openEditProfile();
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  expect(screen.getByRole('dialog')).not.toHaveTextContent('Tu correo cambiará');
  confirm('Guardar cambios');
  expect(await screen.findByRole('status')).toHaveTextContent('Tu perfil se actualizó.');
  expect(requestEmailChange).not.toHaveBeenCalled();
});

test('cambiar contraseña valida, usa el correo de la cuenta y vuelve con aviso', async () => {
  changePassword.mockResolvedValue();
  await openEditProfile();
  const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
  const form = screen.getByRole('form', { name: 'Cambiar contraseña' });

  fill('Contraseña actual', 'vieja1');
  fill('Nueva contraseña', 'nueva1');
  fill('Repite la nueva contraseña', 'nueva2');
  submit();
  expect(within(form).getByRole('alert')).toHaveTextContent('no coinciden');

  fill('Repite la nueva contraseña', 'nueva1');
  submit();
  confirm('Cambiar contraseña');
  expect(await screen.findByRole('status')).toHaveTextContent('Tu contraseña se cambió.');
  expect(changePassword).toHaveBeenCalledWith('jen@x.com', 'vieja1', 'nueva1');
});

test('mi perfil del asesor muestra sus datos reales, con cargo y WhatsApp', async () => {
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com', phone: '+58 414 5550000', whatsapp: 'https://wa.me/584125550000' });
  await renderAt('/mis-inmuebles', { id: 'a1', role: 'asesor', name: 'Ana Asesora' });
  const card = (await screen.findByRole('heading', { name: 'Ana Asesora', level: 1 })).closest('section');
  expect(card).toHaveTextContent('Asesor Inmobiliario en Atlantis Bienes Raíces');
  expect(within(card).getByRole('link', { name: 'Escribir por WhatsApp' })).toHaveAttribute('href', 'https://wa.me/584125550000');
  expect(card).toHaveTextContent('asesor@atlantis.com');
  expect(getMyProfile).toHaveBeenCalledWith('a1');
  expect(screen.queryByText('Liobel Henríquez')).toBeNull(); // no sale del dato de prueba
});

const ASESOR = { id: 'a1', role: 'asesor', name: 'Ana Asesora' };

test('la tarjeta del prospecto abre su perfil y sus guardados no muestran el botón de guardar', async () => {
  await renderAt('/prospectos', ASESOR);
  const [row] = await screen.findAllByRole('article');
  fireEvent.click(within(row).getByText('Jennifer Bloom'));
  expect(await screen.findByRole('heading', { name: 'Recomendaciones del prospecto' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: /Inmuebles Guardados/ }));
  expect((await screen.findAllByRole('article')).length).toBeGreaterThan(0);
  expect(screen.queryByRole('button', { name: 'Guardar' })).toBeNull();
});

test('el asesor edita su perfil incluido el WhatsApp y vuelve a Mi perfil', async () => {
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com', phone: '', whatsapp: 'https://wa.me/584125550000' });
  updateMyProfile.mockImplementation(async (id, f) => ({ name: f.name, email: f.email, phone: f.phone, whatsapp: f.whatsapp }));
  await renderAt('/mis-inmuebles', ASESOR);
  fireEvent.click(await screen.findByRole('link', { name: 'Editar perfil' }));
  const whatsapp = await screen.findByLabelText('Enlace de WhatsApp (opcional)');
  expect(whatsapp).toHaveValue('https://wa.me/584125550000');
  // Un número suelto ya no vale: debe ser el enlace del chat.
  fireEvent.change(whatsapp, { target: { value: '+58 414 9990000' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('enlace de WhatsApp válido');
  fireEvent.change(whatsapp, { target: { value: 'https://wa.me/584149990000' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  confirm('Guardar cambios');
  expect(await screen.findByRole('status')).toHaveTextContent('Tu perfil se actualizó.');
  expect(screen.getByRole('heading', { name: 'Mis Inmuebles (15)' })).toBeInTheDocument();
  expect(updateMyProfile).toHaveBeenCalledWith('a1', expect.objectContaining({ whatsapp: 'https://wa.me/584149990000' }));
});

test('el editar perfil del cliente no muestra WhatsApp', async () => {
  getMyProfile.mockResolvedValue({ name: 'Jennifer Bloom', email: 'jen@x.com', phone: '', whatsapp: null });
  await renderAt('/perfil/editar', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  expect(await screen.findByLabelText('Nombre completo')).toBeInTheDocument();
  expect(screen.queryByLabelText(/WhatsApp/)).toBeNull();
});

test('el modal de registrar inmueble muestra precios según la operación, valida y se cierra', async () => {
  URL.createObjectURL = jest.fn((f) => `blob:${f.name}`);
  URL.revokeObjectURL = jest.fn();
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com' });
  await renderAt('/mis-inmuebles', ASESOR);
  const open = await screen.findByRole('button', { name: /Registrar inmueble/ });
  open.focus(); // como al activarlo con el teclado
  fireEvent.click(open);
  const dialog = screen.getByRole('dialog', { name: 'Registrar inmueble' });
  expect(within(dialog).getByLabelText('Título')).toHaveFocus();

  // Venta por defecto: solo precio de venta; "ambos" muestra los dos.
  expect(within(dialog).getByLabelText('Precio de venta ($)')).toBeInTheDocument();
  expect(within(dialog).queryByLabelText('Precio de alquiler ($/mes)')).toBeNull();
  fireEvent.change(within(dialog).getByLabelText('Operación'), { target: { value: 'ambos' } });
  expect(within(dialog).getByLabelText('Precio de alquiler ($/mes)')).toBeInTheDocument();

  // Fotos: vista previa y quitar.
  const file = new File(['x'], 'sala.jpg', { type: 'image/jpeg' });
  fireEvent.change(dialog.querySelector('input[type="file"]'), { target: { files: [file] } });
  expect(within(dialog).getByAltText('Foto 1')).toHaveAttribute('src', 'blob:sala.jpg');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Quitar foto 1' }));
  expect(within(dialog).queryByAltText('Foto 1')).toBeNull();

  // Arrastrar y soltar: entra la imagen, el PDF no.
  const pdf = new File(['x'], 'plano.pdf', { type: 'application/pdf' });
  fireEvent.drop(within(dialog).getByRole('list'), { dataTransfer: { files: [file, pdf] } });
  expect(within(dialog).getByAltText('Foto 1')).toHaveAttribute('src', 'blob:sala.jpg');
  expect(within(dialog).queryByAltText('Foto 2')).toBeNull();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Quitar foto 1' }));

  // Pegar con Ctrl+V desde un campo de texto también agrega la imagen.
  fireEvent.paste(within(dialog).getByLabelText('Título'), { clipboardData: { files: [file] } });
  expect(within(dialog).getByAltText('Foto 1')).toHaveAttribute('src', 'blob:sala.jpg');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Quitar foto 1' }));

  const fill = (label, value) => fireEvent.change(within(dialog).getByLabelText(label), { target: { value } });
  fill('Título', 'Casa con piscina');
  fill('Ubicación', 'Alta Vista');
  fill('Metros cuadrados (opcional)', '1250');
  fill('Precio de venta ($)', '100.000');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Registrar inmueble' }));
  expect(within(dialog).getByRole('alert')).toHaveTextContent('precio de alquiler');

  fill('Precio de alquiler ($/mes)', '500.5');
  expect(within(dialog).getByLabelText('Precio de venta ($)')).toHaveValue('100.000');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Registrar inmueble' }));
  expect(await screen.findByText('"Casa con piscina" se registró correctamente.')).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(createProperty).toHaveBeenCalledWith('a1', expect.objectContaining({
    titulo: 'Casa con piscina', ubicacion: 'Alta Vista', metros_cuadrados: 1250,
    modalidades: [{ tipo_operacion: 'venta', precio: 100000 }, { tipo_operacion: 'alquiler', precio: 500.5 }],
  }));
  expect(open).toHaveFocus(); // el foco vuelve al botón que abrió el modal

  fireEvent.click(open);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('el menú "···" de un inmueble abre la edición con sus datos y la confirmación de eliminar', async () => {
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com' });
  await renderAt('/mis-inmuebles', ASESOR);
  const [card] = await screen.findAllByRole('article');
  const options = within(card).getByRole('button', { name: 'Opciones' });

  // Menú: abre, se cierra con Esc devolviendo el foco, y vuelve a abrir.
  fireEvent.click(options);
  expect(options).toHaveAttribute('aria-expanded', 'true');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(within(card).queryByRole('menu')).toBeNull();
  expect(options).toHaveFocus();

  // Editar: el formulario llega relleno con los datos del inmueble (p1 está en alquiler).
  fireEvent.click(options);
  fireEvent.click(within(card).getByRole('menuitem', { name: 'Editar' }));
  const editDialog = screen.getByRole('dialog', { name: 'Editar inmueble' });
  expect(within(editDialog).getByLabelText('Título')).toHaveValue('Casa en Alta Vista');
  expect(within(editDialog).getByLabelText('Operación')).toHaveValue('alquiler');
  expect(within(editDialog).getByLabelText('Precio de alquiler ($/mes)')).toHaveValue('500');
  expect(within(editDialog).getByLabelText('Metros cuadrados (opcional)')).toHaveValue('1250');
  expect(within(editDialog).getAllByRole('img', { name: /Foto \d/ })).toHaveLength(4);
  fireEvent.click(within(editDialog).getByRole('button', { name: 'Guardar cambios' }));
  expect(screen.getByRole('dialog', { name: 'Guardar cambios' })).toHaveTextContent('¿Seguro que quieres guardar los cambios de Casa en Alta Vista?');
  expect(updateProperty).not.toHaveBeenCalled();
  confirm('Guardar cambios');
  expect(await screen.findByText('Se guardaron los cambios de "Casa en Alta Vista".')).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(updateProperty).toHaveBeenCalledWith('a1', expect.objectContaining({ id: 'p1' }), expect.objectContaining({ titulo: 'Casa en Alta Vista' }));

  // Desactivar: pide confirmación; Cancelar no hace nada.
  fireEvent.click(options);
  fireEvent.click(within(card).getByRole('menuitem', { name: 'Desactivar' }));
  const deleteDialog = screen.getByRole('dialog', { name: 'Desactivar inmueble' });
  expect(deleteDialog).toHaveTextContent('¿Seguro que quieres desactivar Casa en Alta Vista?');
  fireEvent.click(within(deleteDialog).getByRole('button', { name: 'Cancelar' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(options);
  fireEvent.click(within(card).getByRole('menuitem', { name: 'Desactivar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Desactivar inmueble' }));
  expect(await screen.findByText('"Casa en Alta Vista" se desactivó y ya no aparece en el catálogo.')).toBeInTheDocument();
  expect(deactivateProperty).toHaveBeenCalledWith(expect.objectContaining({ id: 'p1' }));
});

test('si la base rechaza el registro, el error se muestra en el formulario y no se cierra', async () => {
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com' });
  createProperty.mockRejectedValue(new Error('x'));
  await renderAt('/mis-inmuebles', ASESOR);
  fireEvent.click(await screen.findByRole('button', { name: /Registrar inmueble/ }));
  const dialog = screen.getByRole('dialog', { name: 'Registrar inmueble' });
  const fill = (label, value) => fireEvent.change(within(dialog).getByLabelText(label), { target: { value } });
  fill('Título', 'Casa con piscina');
  fill('Ubicación', 'Alta Vista');
  fill('Precio de venta ($)', '100000');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Registrar inmueble' }));
  expect(await within(dialog).findByRole('alert')).toHaveTextContent('No se pudo guardar el inmueble');
  expect(within(dialog).getByRole('button', { name: 'Registrar inmueble' })).toBeEnabled();
});

test('en Mis Inmuebles la tarjeta y "Ver Más" abren el detalle del asesor, sin acciones del cliente', async () => {
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com' });
  await renderAt('/mis-inmuebles', ASESOR);
  const [card] = await screen.findAllByRole('article');

  fireEvent.click(within(card).getByRole('button', { name: 'Opciones' })); // el menú no navega
  expect(screen.queryByRole('link', { name: 'Volver' })).toBeNull();
  fireEvent.keyDown(document, { key: 'Escape' });

  fireEvent.click(within(card).getByText('Casa'));
  expect(await screen.findByRole('heading', { name: /^Casa en Alta Vista en Alquiler$/ })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Guardar inmueble' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'Ver Perfil' })).toBeNull();

  fireEvent.click(screen.getByRole('link', { name: 'Volver' }));
  const [again] = await screen.findAllByRole('article');
  fireEvent.click(within(again).getByRole('link', { name: 'Ver Más' }));
  expect(await screen.findByRole('link', { name: 'Volver' })).toBeInTheDocument();
});

test('un inmueble guardado del prospecto abre su detalle con migas del prospecto y vuelve a guardados', async () => {
  await renderAt('/prospectos/jennifer-bloom/guardados', ASESOR);
  const [card] = await screen.findAllByRole('article');
  expect(within(card).queryByRole('link', { name: /Liobel/ })).toBeNull(); // el contacto no enlaza a rutas del cliente
  fireEvent.click(within(card).getByRole('link', { name: 'Ver Más' }));

  expect(await screen.findByRole('heading', { name: /^Casa en Alta Vista/ })).toBeInTheDocument();
  expect(await screen.findByRole('link', { name: 'Perfil de Jennifer Bloom' })).toHaveAttribute('href', '/prospectos/jennifer-bloom/guardados');
  expect(screen.queryByRole('button', { name: 'Guardar inmueble' })).toBeNull();

  fireEvent.click(screen.getByRole('link', { name: 'Volver' }));
  expect(await screen.findByRole('tab', { name: /Inmuebles Guardados/ })).toHaveAttribute('aria-selected', 'true');
});

test('el botón rápido del navbar cierra la sesión, para cliente y asesor', async () => {
  for (const session of [{ id: 'u1', role: 'cliente', name: 'Jennifer Bloom' }, ASESOR]) {
    await renderAt(session.role === 'asesor' ? '/prospectos' : '/perfil/preferencias', session);
    const header = await screen.findByRole('banner');
    fireEvent.click(within(header).getByRole('button', { name: 'Cerrar sesión' }));
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(logout).toHaveBeenCalled();
    cleanup();
  }
});

test('quien llega desde el correo de invitación crea su contraseña y entra a su módulo', async () => {
  setPassword.mockResolvedValue();
  getUsers.mockResolvedValue(TEAM);
  getAllProperties.mockResolvedValue([HOUSE]);
  await renderAt('/crear-contrasena', { id: 'u2', role: 'gestor', name: 'Gina Gestora' });
  fireEvent.change(await screen.findByLabelText('Contraseña'), { target: { value: 'secreta1' } });
  fireEvent.change(screen.getByLabelText('Repite la contraseña'), { target: { value: 'secreta1' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar y entrar' }));
  expect(await screen.findByText('Total usuarios')).toBeInTheDocument();
  expect(setPassword).toHaveBeenCalledWith('secreta1');
});

test('el gestor edita un inmueble desde el inventario y guarda tras confirmar', async () => {
  getUsers.mockResolvedValue(TEAM);
  getAllProperties.mockResolvedValue([{ ...HOUSE, descripcion: 'Casa amplia', estatus_legal: 'Documentos en regla', imagenes: [], propietario: { id: 'p1', nombre: 'Pedro', correo: 'p@a.com', telefono: null } }]);
  updatePanelProperty.mockResolvedValue();
  registerClient.mockResolvedValue({ cliente: { id: 'p1', nombre: 'Pedro', correo: 'p@a.com', telefono: null } });
  await renderAt('/gestor/inmuebles', { id: 'u2', role: 'gestor', name: 'Gina Gestora' });
  fireEvent.click(await screen.findByRole('button', { name: 'Opciones de Casa en Alta Vista' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Editar' }));
  const form = within(screen.getByRole('dialog'));
  expect(form.getByDisplayValue('Casa en Alta Vista')).toBeInTheDocument();
  fireEvent.click(form.getByRole('button', { name: 'Guardar cambios' }));
  confirm('Guardar cambios');
  expect(await screen.findByText('Se guardaron los cambios de "Casa en Alta Vista".')).toBeInTheDocument();
  expect(updatePanelProperty).toHaveBeenCalledTimes(1);
});

test('el visitante sin cuenta busca, ve inmuebles y asesores, pero no lo que se guarda a su nombre', async () => {
  await renderAt('/inmuebles');
  expect(screen.getByRole('heading', { name: 'Busca nuevos inmuebles' })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Todos los inmuebles' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Recomendados para ti' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Guardar' })).toBeNull();
  const nav = within(screen.getByRole('banner'));
  expect(nav.getByRole('link', { name: 'Inmuebles' })).toBeInTheDocument();
  fireEvent.click(nav.getByRole('link', { name: 'Asesores' }));
  expect(await screen.findByRole('heading', { name: 'Equipo de Profesionales' })).toBeInTheDocument();
  cleanup();
  await renderAt('/perfil'); // lo que es personal sigue pidiendo cuenta
  expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
});

test('el cliente sube y quita su foto de perfil desde Editar perfil', async () => {
  getMyProfile.mockResolvedValue({ ...ME, photo: null });
  updateMyPhoto.mockResolvedValue('https://x.supabase.co/storage/v1/object/public/perfiles/u1/1.jpg');
  removeMyPhoto.mockResolvedValue();
  await renderAt('/perfil/editar', { id: 'u1', role: 'cliente', name: 'Jennifer Bloom' });
  const file = new File(['x'], 'yo.png', { type: 'image/png' });
  fireEvent.change(await screen.findByLabelText('Subir foto'), { target: { files: [file] } });
  expect(await screen.findByText('Tu foto se actualizó.')).toBeInTheDocument();
  expect(updateMyPhoto).toHaveBeenCalledWith('u1', file, null);
  expect(screen.getByRole('img', { name: 'Tu foto de perfil' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Quitar foto' }));
  expect(await screen.findByText('Se quitó tu foto.')).toBeInTheDocument();
  expect(removeMyPhoto).toHaveBeenCalledWith('u1', 'https://x.supabase.co/storage/v1/object/public/perfiles/u1/1.jpg');
});
