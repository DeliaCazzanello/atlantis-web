// Datos de prueba: se reemplazan por Supabase cuando se conecte la base de datos.
// Solo src/services/ puede importar este archivo (lo verifica lib.test.js).
const HOUSE = '/img/house.jpg';
const AVATAR = '/img/advisor.jpg';
const CONTACT_PHOTO = '/img/contact.jpg';
const GALLERY = ['/img/gallery-bath.jpg', '/img/gallery-kitchen.jpg', '/img/gallery-bedroom.jpg'];

export const ADVISOR = {
  id: 'liobel-henriquez',
  name: 'Liobel Henríquez',
  role: 'Asesor Inmobiliario',
  title: 'Asesor Inmobiliario en Atlantis Bienes Raíces',
  phone: '+58 0444 555 555',
  email: 'atlantis@gmail.com',
  photo: AVATAR,
};

export const ADVISORS = [
  ADVISOR,
  { ...ADVISOR, id: 'maria-gonzalez', name: 'María González', role: 'Asesora Inmobiliaria' },
  { ...ADVISOR, id: 'jose-ramirez', name: 'José Ramírez', role: 'Asesor Inmobiliario' },
  { ...ADVISOR, id: 'carla-mendoza', name: 'Carla Mendoza', role: 'Asesora Inmobiliaria' },
  { ...ADVISOR, id: 'luis-salazar', name: 'Luis Salazar', role: 'Asesor Inmobiliario' },
];


const RENT_ONLY = [0, 7, 10, 13];
const RENT_AND_SALE = [3];
const TYPES = ['Casa', 'Apartamento', 'Casa', 'Apartamento', 'Local'];
const ZONES = ['Alta Vista', 'Villa Bolivia', 'Terrazas del Caroní', 'Castillito'];
const ROOMS = [4, 3, 2, 3, 1];
const BATHS = [3, 2, 1, 2, 1];

// 15 inmuebles; un inmueble puede estar en venta, en alquiler o en ambos (prices tiene una clave por operación).
// Cada inmueble lo publica un asesor (3 por asesor); contact es ese asesor.
export const PROPERTIES = Array.from({ length: 15 }, (_, i) => {
  const advisor = ADVISORS[i % ADVISORS.length];
  let prices = { venta: 100000 };
  if (RENT_ONLY.includes(i)) prices = { alquiler: 500 };
  if (RENT_AND_SALE.includes(i)) prices = { venta: 100000, alquiler: 500 };
  return {
    id: `p${i + 1}`,
    prices,
    type: TYPES[i % 5],
    zone: ZONES[i % 4],
    location: `${ZONES[i % 4]}, Puerto Ordaz`,
    area: 1250,
    rooms: ROOMS[i % 5],
    baths: BATHS[i % 5],
    photo: HOUSE,
    photos: [HOUSE, ...GALLERY],
    description: `Espectacular ${TYPES[i % 5].toLowerCase()} de 1250 metros cuadrados, ubicada en ${ZONES[i % 4]}. `
      + `Cuenta con piscina, tres puestos de estacionamiento, ${ROOMS[i % 5]} habitaciones y ${BATHS[i % 5]} baños. `
      + 'Tiene vigilancia las 24 horas del día.',
    advisorId: advisor.id,
    contact: advisor,
  };
});

const PREFS = { type: 'Apartamento', rooms: 3, zone: 'Alta Vista', baths: 2, budget: [100000, 1000000] };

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
  // También es la clienta de la demo (cliente@atlantis.com): su perfil y preferencias salen de aquí.
  { ...prospect('jennifer-bloom', 'Jennifer Bloom', 'JenBloom@gmail.com', 94), photo: CONTACT_PHOTO },
  prospect('carlos-medina', 'Carlos Medina', 'cmedina@gmail.com', 68),
  prospect('ana-rojas', 'Ana Rojas', 'anarojas@gmail.com', 30),
];
