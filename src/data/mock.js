// Datos de prueba.
// Solo src/services/ puede importar este archivo (lo verifica lib.test.js).
const HOUSE = '/img/house.jpg';
const AVATAR = '/img/advisor.jpg';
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
