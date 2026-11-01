import { USERS } from '../data/mock';

const SESSION_KEY = 'atlantis.session';

export const DEMO_CREDENTIALS = USERS.map(({ email, password, role }) => ({ email, password, role }));

export async function login(email, password) {
  const found = USERS.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
  if (!found) return null;
  const user = { email: found.email, role: found.role, name: found.name };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
}

// shortcut: síncrono porque lee sessionStorage; con Supabase Auth pasa a ser async y App necesita un estado de carga.
export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}
