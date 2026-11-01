import { cleanup, fireEvent, render, screen, waitForElementToBeRemoved, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { changePassword, getCachedUser, getSession, login, logout, register, rememberUser } from './services/auth';
import { getMyProfile, requestEmailChange, updateMyProfile } from './services/users';
import { getPreferences, savePreferences } from './services/preferences';

// El servicio real habla con Supabase; aquí se simula la sesión.
jest.mock('./services/auth', () => ({
  getCachedUser: jest.fn(),
  rememberUser: jest.fn(),
  changePassword: jest.fn(),
  getSession: jest.fn(),
  login: jest.fn(),
  register: jest.fn(),
  logout: jest.fn(),
  onSignOut: () => () => {},
}));

jest.mock('./services/users', () => ({ getMyProfile: jest.fn(), updateMyProfile: jest.fn(), requestEmailChange: jest.fn() }));
jest.mock('./services/preferences', () => ({ getPreferences: jest.fn(), savePreferences: jest.fn() }));

const PREFS = { type: 'Apartamento', zone: 'Alta Vista', rooms: 3, baths: 2, budget: [100000, 1000000] };

// CRA reinicia los mocks antes de cada prueba; por defecto el cliente aún no tiene preferencias.
beforeEach(() => {
  getPreferences.mockResolvedValue(null);
});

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
  fireEvent.click(screen.getByRole('link', { name: /Volver a Inmuebles/ }));
  expect(await screen.findByRole('list', { name: 'Filtros aplicados' })).toHaveTextContent('Casa');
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
  render(<MemoryRouter initialEntries={['/inicio']}><App /></MemoryRouter>);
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
  expect(await screen.findByRole('alert')).toHaveTextContent('Ese correo ya está registrado');
  expect(updateMyProfile).not.toHaveBeenCalled();
});

test('sin cambiar el correo no se pide confirmación', async () => {
  updateMyProfile.mockResolvedValue(ME);
  await openEditProfile();
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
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
  expect(await screen.findByRole('status')).toHaveTextContent('Tu contraseña se cambió.');
  expect(changePassword).toHaveBeenCalledWith('jen@x.com', 'vieja1', 'nueva1');
});

test('mi perfil del asesor muestra sus datos reales, con cargo y WhatsApp', async () => {
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com', phone: '+58 414 5550000', whatsapp: '+58 412 5550000' });
  await renderAt('/mis-inmuebles', { id: 'a1', role: 'asesor', name: 'Ana Asesora' });
  const card = (await screen.findByRole('heading', { name: 'Ana Asesora', level: 1 })).closest('section');
  expect(card).toHaveTextContent('Asesor Inmobiliario en Atlantis Bienes Raíces');
  expect(card).toHaveTextContent('+58 412 5550000');
  expect(card).toHaveTextContent('asesor@atlantis.com');
  expect(getMyProfile).toHaveBeenCalledWith('a1');
  expect(screen.queryByText('Liobel Henríquez')).toBeNull(); // ya no sale del dato de prueba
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
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com', phone: '', whatsapp: '+58 412 5550000' });
  updateMyProfile.mockImplementation(async (id, f) => ({ name: f.name, email: f.email, phone: f.phone, whatsapp: f.whatsapp }));
  await renderAt('/mis-inmuebles', ASESOR);
  fireEvent.click(await screen.findByRole('link', { name: 'Editar perfil' }));
  const whatsapp = await screen.findByLabelText('WhatsApp (opcional)');
  expect(whatsapp).toHaveValue('+58 412 5550000');
  fireEvent.change(whatsapp, { target: { value: '+58 414 9990000' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Tu perfil se actualizó.');
  expect(screen.getByRole('heading', { name: 'Mis Inmuebles (15)' })).toBeInTheDocument();
  expect(updateMyProfile).toHaveBeenCalledWith('a1', expect.objectContaining({ whatsapp: '+58 414 9990000' }));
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

  const fill = (label, value) => fireEvent.change(within(dialog).getByLabelText(label), { target: { value } });
  fill('Título', 'Casa con piscina');
  fill('Ubicación', 'Alta Vista');
  fill('Metros cuadrados', '1250');
  fill('Precio de venta ($)', '100.000');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Registrar inmueble' }));
  expect(within(dialog).getByRole('alert')).toHaveTextContent('precio de alquiler');

  fill('Precio de alquiler ($/mes)', '500');
  expect(within(dialog).getByLabelText('Precio de venta ($)')).toHaveValue('100.000');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Registrar inmueble' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('status')).toHaveTextContent('"Casa con piscina" aún no se guarda');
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
  expect(within(editDialog).getByLabelText('Metros cuadrados')).toHaveValue('1250');
  expect(within(editDialog).getAllByRole('img', { name: /Foto \d/ })).toHaveLength(4);
  fireEvent.click(within(editDialog).getByRole('button', { name: 'Guardar cambios' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('status')).toHaveTextContent('los cambios de "Casa en Alta Vista" aún no se guardan');

  // Eliminar: pide confirmación; Cancelar no hace nada.
  fireEvent.click(options);
  fireEvent.click(within(card).getByRole('menuitem', { name: 'Eliminar' }));
  const deleteDialog = screen.getByRole('dialog', { name: 'Eliminar inmueble' });
  expect(deleteDialog).toHaveTextContent('¿Seguro que quieres eliminar Casa en Alta Vista?');
  fireEvent.click(within(deleteDialog).getByRole('button', { name: 'Cancelar' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(options);
  fireEvent.click(within(card).getByRole('menuitem', { name: 'Eliminar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Eliminar inmueble' }));
  expect(screen.getByRole('status')).toHaveTextContent('"Casa en Alta Vista" aún no se elimina');
});

test('en Mis Inmuebles la tarjeta y "Ver Más" abren el detalle del asesor, sin acciones del cliente', async () => {
  getMyProfile.mockResolvedValue({ name: 'Ana Asesora', email: 'asesor@atlantis.com' });
  await renderAt('/mis-inmuebles', ASESOR);
  const [card] = await screen.findAllByRole('article');

  fireEvent.click(within(card).getByRole('button', { name: 'Opciones' })); // el menú no navega
  expect(screen.queryByRole('link', { name: /Volver a Mis Inmuebles/ })).toBeNull();
  fireEvent.keyDown(document, { key: 'Escape' });

  fireEvent.click(within(card).getByText('Casa'));
  expect(await screen.findByRole('heading', { name: /^Casa en Alta Vista en Alquiler$/ })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Guardar inmueble' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'Ver Perfil' })).toBeNull();

  fireEvent.click(screen.getByRole('link', { name: /Volver a Mis Inmuebles/ }));
  const [again] = await screen.findAllByRole('article');
  fireEvent.click(within(again).getByRole('link', { name: 'Ver Más' }));
  expect(await screen.findByRole('link', { name: /Volver a Mis Inmuebles/ })).toBeInTheDocument();
});

test('un inmueble guardado del prospecto abre su detalle con migas del prospecto y vuelve a guardados', async () => {
  await renderAt('/prospectos/jennifer-bloom/guardados', ASESOR);
  const [card] = await screen.findAllByRole('article');
  expect(within(card).queryByRole('link', { name: /Liobel/ })).toBeNull(); // el contacto no enlaza a rutas del cliente
  fireEvent.click(within(card).getByRole('link', { name: 'Ver Más' }));

  expect(await screen.findByRole('heading', { name: /^Casa en Alta Vista/ })).toBeInTheDocument();
  expect(await screen.findByRole('link', { name: 'Perfil de Jennifer Bloom' })).toHaveAttribute('href', '/prospectos/jennifer-bloom/guardados');
  expect(screen.queryByRole('button', { name: 'Guardar inmueble' })).toBeNull();

  fireEvent.click(screen.getByRole('link', { name: /Volver al perfil/ }));
  expect(await screen.findByRole('tab', { name: /Inmuebles Guardados/ })).toHaveAttribute('aria-selected', 'true');
});

test('el botón rápido del navbar cierra la sesión, para cliente y asesor', async () => {
  for (const session of [{ id: 'u1', role: 'cliente', name: 'Jennifer Bloom' }, ASESOR]) {
    await renderAt(session.role === 'asesor' ? '/prospectos' : '/inicio', session);
    const header = await screen.findByRole('banner');
    fireEvent.click(within(header).getByRole('button', { name: 'Cerrar sesión' }));
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(logout).toHaveBeenCalled();
    cleanup();
  }
});
