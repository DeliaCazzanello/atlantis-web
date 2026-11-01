// Datos de prueba: se reemplazan por Supabase cuando se conecte la base de datos.
// Solo src/services/ puede importar este archivo (lo verifica lib.test.js).
const HOUSE = '/img/house.svg';
const AVATAR = '/img/avatar.svg';

// shortcut: credenciales en texto plano solo para la demo, reemplazar por Supabase Auth.
export const USERS = [
  { email: 'asesor@atlantis.com', password: 'asesor123', role: 'asesor', name: 'Liobel Henríquez' },
  { email: 'cliente@atlantis.com', password: 'cliente123', role: 'cliente', name: 'Jennifer Bloom' },
];

export const ADVISOR = {
  name: 'Liobel Henríquez',
  title: 'Asesor Inmobiliario en Atlantis Bienes Raíces',
  phone: '+58 0444 555 555',
  email: 'atlantis@gmail.com',
  photo: AVATAR,
};

const CONTACT = { name: 'Jennifer Bloom', phone: '+58 0444 999 9999', photo: AVATAR };

// 15 inmuebles: 5 en alquiler y 10 en venta, como en el diseño.
export const PROPERTIES = Array.from({ length: 15 }, (_, i) => {
  const rent = [0, 3, 7, 10, 13].includes(i);
  return {
    id: `p${i + 1}`,
    operation: rent ? 'alquiler' : 'venta',
    price: rent ? 500 : 100000,
    type: 'Casa',
    location: 'Alta Vista, Terrazas del Caroní',
    area: 1250,
    rooms: 4,
    baths: 3,
    photo: HOUSE,
    contact: CONTACT,
  };
});

const PREFS = { type: 'Apartamento', rooms: 3, zone: 'Alta Vista', baths: 3, budget: [100000, 800000] };

const RECOMMENDATIONS = [
  { id: 'r1', title: 'Casa en Alta Vista', specs: '3 Habs, 2 Baños, 1050 M²', matches: ['Zona', 'Presupuesto', 'Tipo', 'Baños', 'Hab.'], percent: 98, photo: HOUSE },
  { id: 'r2', title: 'Casa en Alta Vista', specs: '3 Habs, 2 Baños, 1050 M²', matches: ['Zona', 'Presupuesto', 'Tipo'], percent: 60, photo: HOUSE },
  { id: 'r3', title: 'Casa en Alta Vista', specs: '3 Habs, 2 Baños, 1050 M²', matches: ['Zona', 'Presupuesto', 'Tipo'], percent: 98, photo: HOUSE },
];

const HISTORY = Array.from({ length: 5 }, (_, i) => ({
  id: `h${i + 1}`,
  date: '15 Jun 2026',
  time: '10:40 p.m.',
  filters: PREFS,
}));

const prospect = (id, name, email, score) => ({
  id,
  name,
  email,
  phone: '+58 0444 999 9999',
  photo: AVATAR,
  score,
  preferences: PREFS,
  saved: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'],
  recommendations: RECOMMENDATIONS,
  history: HISTORY,
});

export const PROSPECTS = [
  prospect('jennifer-bloom', 'Jennifer Bloom', 'JenBloom@gmail.com', 94),
  prospect('carlos-medina', 'Carlos Medina', 'cmedina@gmail.com', 68),
  prospect('ana-rojas', 'Ana Rojas', 'anarojas@gmail.com', 30),
];
