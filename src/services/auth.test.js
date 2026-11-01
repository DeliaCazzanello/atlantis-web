import supabase from '../supabase/client';
import { changePassword, getCachedUser, getSession, login, logout, onSignOut, register } from './auth';

// Cliente de Supabase falso: lo justo para auth.js.
jest.mock('../supabase/client', () => {
  const row = { current: null };
  const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: row.current, error: null }) };
  return {
    __esModule: true,
    default: {
      row,
      from: () => query,
      auth: {
        signInWithPassword: jest.fn(),
        signOut: jest.fn(async () => ({})),
        getSession: jest.fn(),
        onAuthStateChange: jest.fn(),
        updateUser: jest.fn(),
        signUp: jest.fn(),
      },
    },
  };
});

const AUTH_USER = { id: 'u1', email: 'ana@x.com' };

beforeEach(() => {
  localStorage.clear();
  supabase.row.current = { nombre: 'Ana', rol: 1 };
  supabase.auth.signOut.mockResolvedValue({});
});

test('al iniciar sesión guarda el usuario y al cerrarla lo borra', async () => {
  supabase.auth.signInWithPassword.mockResolvedValue({ data: { user: AUTH_USER }, error: null });
  expect(await login(' Ana@X.com ', 'secreta')).toEqual({ id: 'u1', email: 'ana@x.com', name: 'Ana', role: 'cliente' });
  expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({ email: 'ana@x.com', password: 'secreta' });
  expect(getCachedUser()).toMatchObject({ id: 'u1', role: 'cliente' });

  await logout();
  expect(getCachedUser()).toBeNull();
});

test('credenciales incorrectas dan un mensaje en español y no guardan nada', async () => {
  supabase.auth.signInWithPassword.mockResolvedValue({ data: {}, error: { code: 'invalid_credentials' } });
  await expect(login('ana@x.com', 'mala')).rejects.toMatchObject({ userMessage: 'Correo o contraseña incorrectos.' });
  expect(getCachedUser()).toBeNull();
});

test('sin sesión en Supabase se borra el usuario guardado', async () => {
  localStorage.setItem('atlantis.user', JSON.stringify({ id: 'u1', name: 'Ana', role: 'cliente' }));
  supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
  expect(await getSession()).toBeNull();
  expect(getCachedUser()).toBeNull();
});

test('una cuenta sin perfil cierra la sesión y no queda guardada', async () => {
  supabase.row.current = null;
  supabase.auth.getSession.mockResolvedValue({ data: { session: { user: AUTH_USER } } });
  await expect(getSession()).rejects.toMatchObject({ userMessage: expect.stringMatching(/no tiene un perfil/) });
  expect(supabase.auth.signOut).toHaveBeenCalled();
  expect(getCachedUser()).toBeNull();
});

test('un dato guardado dañado o con rol desconocido se ignora', () => {
  localStorage.setItem('atlantis.user', '{no es json');
  expect(getCachedUser()).toBeNull();
  localStorage.setItem('atlantis.user', JSON.stringify({ id: 'u1', name: 'Ana', role: 'admin' }));
  expect(getCachedUser()).toBeNull();
});

test('si la sesión se cierra en otra pestaña se borra el usuario guardado', () => {
  let listener;
  supabase.auth.onAuthStateChange.mockImplementation((cb) => {
    listener = cb;
    return { data: { subscription: { unsubscribe: jest.fn() } } };
  });
  localStorage.setItem('atlantis.user', JSON.stringify({ id: 'u1', name: 'Ana', role: 'cliente' }));
  const onOut = jest.fn();
  onSignOut(onOut);
  listener('TOKEN_REFRESHED');
  expect(onOut).not.toHaveBeenCalled();
  listener('SIGNED_OUT');
  expect(onOut).toHaveBeenCalled();
  expect(getCachedUser()).toBeNull();
});

test('cambiar contraseña comprueba la actual antes de guardar la nueva', async () => {
  supabase.auth.signInWithPassword.mockResolvedValue({ data: {}, error: { code: 'invalid_credentials' } });
  await expect(changePassword('ana@x.com', 'mala', 'nueva1')).rejects.toMatchObject({ userMessage: 'La contraseña actual no es correcta.' });
  expect(supabase.auth.updateUser).not.toHaveBeenCalled();

  supabase.auth.signInWithPassword.mockResolvedValue({ data: { user: AUTH_USER }, error: null });
  supabase.auth.updateUser.mockResolvedValue({ error: { code: 'same_password' } });
  await expect(changePassword('ana@x.com', 'buena', 'buena')).rejects.toMatchObject({ userMessage: expect.stringMatching(/distinta/) });

  supabase.auth.updateUser.mockResolvedValue({ error: null });
  await changePassword('ana@x.com', 'buena', 'nueva1');
  expect(supabase.auth.signInWithPassword).toHaveBeenLastCalledWith({ email: 'ana@x.com', password: 'buena' });
  expect(supabase.auth.updateUser).toHaveBeenLastCalledWith({ password: 'nueva1' });
});

test('si Supabase limita los correos (429) el registro lo explica', async () => {
  supabase.auth.signUp.mockResolvedValue({ data: {}, error: { status: 429, code: 'over_email_send_rate_limit' } });
  await expect(register({ nombre: 'Ana', email: 'ana@x.com', password: '123456', telefono: '' }))
    .rejects.toMatchObject({ userMessage: expect.stringMatching(/demasiados correos/) });
});
