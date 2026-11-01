import { useEffect, useRef, useState } from 'react';
import SelectField from './SelectField';
import { PROPERTY_TYPES, ZONES } from '../lib';
import './PropertyForm.css';

// Operación del formulario → filas de inmueble_modalidad (tipo_operacion = 'venta' | 'alquiler').
const OPERATIONS = [
  ['venta', 'Venta'],
  ['alquiler', 'Alquiler'],
  ['ambos', 'Venta y alquiler'],
];
const OPERATION_KEYS = { venta: ['venta'], alquiler: ['alquiler'], ambos: ['venta', 'alquiler'] };
const PRICE_LABEL = { venta: 'Precio de venta ($)', alquiler: 'Precio de alquiler ($/mes)' };

const SMALLINT_MAX = 32767; // metros_cuadrados, habitaciones y baños son smallint
const EMPTY = {
  titulo: '', tipo: PROPERTY_TYPES[0], operacion: 'venta', precioVenta: '', precioAlquiler: '',
  metros: '', habitaciones: '', banos: '', ubicacion: '', descripcion: '',
};

const digits = (value) => value.replace(/\D/g, '');
const isLocalPreview = (url) => url.startsWith('blob:'); // vistas previas creadas aquí; las fotos ya subidas no se liberan

// Inmueble existente → valores del formulario (para editar).
export function propertyToForm(p) {
  const has = (op) => p.prices[op] != null;
  const text = (v) => (v == null ? '' : String(v));
  return {
    values: {
      titulo: p.title ?? `${p.type} en ${p.zone}`,
      tipo: p.type,
      operacion: has('venta') && has('alquiler') ? 'ambos' : (has('alquiler') ? 'alquiler' : 'venta'),
      precioVenta: text(p.prices.venta),
      precioAlquiler: text(p.prices.alquiler),
      metros: text(p.area),
      habitaciones: text(p.rooms),
      banos: text(p.baths),
      ubicacion: p.location,
      descripcion: p.description ?? '',
    },
    images: (p.photos ?? [p.photo]).map((url) => ({ url, file: null })),
  };
}
const money = (value) => (value ? Number(value).toLocaleString('de-DE') : '');
const priceKey = (op) => (op === 'venta' ? 'precioVenta' : 'precioAlquiler');

// Validación en el navegador para avisar rápido; al conectar Supabase la base valida tipos y nulos.
function validate(form) {
  if (!form.titulo.trim()) return 'Escribe un título para el inmueble.';
  if (!form.ubicacion.trim()) return 'Escribe la ubicación.';
  const metros = Number(form.metros);
  if (!metros || metros > SMALLINT_MAX) return 'Escribe los metros cuadrados (un número mayor que 0).';
  if (Number(form.habitaciones) > 50 || Number(form.banos) > 50) return 'Revisa la cantidad de habitaciones y baños.';
  const missing = OPERATION_KEYS[form.operacion].find((op) => !Number(form[priceKey(op)]));
  if (missing) return `Escribe el ${PRICE_LABEL[missing].toLowerCase().replace(/ \(.*\)/, '')}.`;
  return '';
}

// Datos del formulario → forma de las tablas inmueble e inmueble_modalidad.
// Sin estatus_legal, estado_comercial ni id_propietario: los gestionan otros módulos de la base unificada.
function toPayload(form, images) {
  const optional = (v) => (v === '' ? null : Number(v));
  return {
    titulo: form.titulo.trim(),
    descripcion: form.descripcion.trim(),
    tipo: form.tipo,
    metros_cuadrados: Number(form.metros),
    habitaciones: optional(form.habitaciones),
    baños: optional(form.banos),
    ubicacion: form.ubicacion.trim(),
    // Archivos nuevos por subir y URLs de fotos que ya existían.
    imagenes: images.map((img) => img.file ?? img.url),
    modalidades: OPERATION_KEYS[form.operacion].map((op) => ({ tipo_operacion: op, precio: Number(form[priceKey(op)]) })),
  };
}

// initial: { values, images } de propertyToForm para editar; sin él, formulario vacío para registrar.
export default function PropertyForm({ initial, submitLabel = 'Registrar inmueble', onSubmit, onCancel }) {
  const [form, setForm] = useState(initial?.values ?? EMPTY);
  const [images, setImages] = useState(initial?.images ?? []); // { file, url }; file null = foto ya existente
  const [error, setError] = useState('');
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // Libera las vistas previas que sigan abiertas al cerrar el formulario (las quitadas se liberan al quitarlas).
  const imagesRef = useRef(images);
  imagesRef.current = images;
  useEffect(() => () => imagesRef.current.filter((img) => isLocalPreview(img.url)).forEach((img) => URL.revokeObjectURL(img.url)), []);

  function addImages(e) {
    const files = [...e.target.files].filter((f) => f.type.startsWith('image/'));
    setImages((list) => [...list, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    e.target.value = ''; // permite volver a elegir el mismo archivo
  }

  function removeImage(url) {
    if (isLocalPreview(url)) URL.revokeObjectURL(url);
    setImages((list) => list.filter((img) => img.url !== url));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const problem = validate(form);
    setError(problem);
    if (!problem) onSubmit(toPayload(form, images));
  }

  const numberField = (name, label, placeholder) => (
    <div className="o-field">
      <label className="o-field__label" htmlFor={`property-${name}`}>{label}</label>
      <input
        id={`property-${name}`}
        className="o-field__input"
        inputMode="numeric"
        placeholder={placeholder}
        value={form[name]}
        onChange={(e) => set(name, digits(e.target.value))}
      />
    </div>
  );

  return (
    <form className="c-property-form" onSubmit={handleSubmit} noValidate>
      <div className="o-form-card__grid">
        <div className="o-field c-property-form__wide">
          <label className="o-field__label" htmlFor="property-titulo">Título</label>
          <input
            id="property-titulo"
            className="o-field__input"
            placeholder="Casa en Alta Vista con piscina"
            value={form.titulo}
            onChange={(e) => set('titulo', e.target.value)}
          />
        </div>

        <SelectField
          id="property-tipo"
          label="Tipo de propiedad"
          options={PROPERTY_TYPES.map((t) => [t, t])}
          value={form.tipo}
          onChange={(v) => set('tipo', v)}
        />
        <SelectField
          id="property-operacion"
          label="Operación"
          options={OPERATIONS}
          value={form.operacion}
          onChange={(v) => set('operacion', v)}
        />

        {OPERATION_KEYS[form.operacion].map((op) => (
          <div key={op} className="o-field">
            <label className="o-field__label" htmlFor={`property-${priceKey(op)}`}>{PRICE_LABEL[op]}</label>
            <input
              id={`property-${priceKey(op)}`}
              className="o-field__input"
              inputMode="numeric"
              placeholder={op === 'venta' ? '100.000' : '500'}
              value={money(form[priceKey(op)])}
              onChange={(e) => set(priceKey(op), digits(e.target.value))}
            />
          </div>
        ))}

        <div className="o-field">
          <label className="o-field__label" htmlFor="property-ubicacion">Ubicación</label>
          <input
            id="property-ubicacion"
            className="o-field__input"
            list="property-zonas"
            placeholder="Alta Vista, Puerto Ordaz"
            value={form.ubicacion}
            onChange={(e) => set('ubicacion', e.target.value)}
          />
          <datalist id="property-zonas">
            {ZONES.map((z) => <option key={z} value={z} />)}
          </datalist>
        </div>

        {numberField('metros', 'Metros cuadrados', '1250')}
        {numberField('habitaciones', 'Habitaciones (opcional)', '3')}
        {numberField('banos', 'Baños (opcional)', '2')}

        <div className="o-field c-property-form__wide">
          <label className="o-field__label" htmlFor="property-descripcion">Descripción</label>
          <textarea
            id="property-descripcion"
            className="o-field__input o-field__input--textarea"
            placeholder="Cuenta con piscina, tres puestos de estacionamiento y vigilancia 24 horas."
            value={form.descripcion}
            onChange={(e) => set('descripcion', e.target.value)}
          />
        </div>

        <div className="o-field c-property-form__wide">
          <span className="o-field__label" id="property-fotos-label">Fotos</span>
          <ul className="c-property-form__photos" aria-labelledby="property-fotos-label">
            {images.map((img, i) => (
              <li key={img.url} className="c-property-form__photo">
                <img src={img.url} alt={`Foto ${i + 1}`} />
                <button
                  type="button"
                  className="o-icon-btn c-property-form__remove"
                  onClick={() => removeImage(img.url)}
                  aria-label={`Quitar foto ${i + 1}`}
                >
                  ✕
                </button>
              </li>
            ))}
            <li>
              <label className="c-property-form__add">
                <input type="file" accept="image/*" multiple className="u-sr-only" onChange={addImages} />
                + Agregar fotos
              </label>
            </li>
          </ul>
          <p className="o-form-card__hint">La primera foto será la portada del inmueble.</p>
        </div>
      </div>

      {error && <p className="o-form-card__error" role="alert">{error}</p>}
      <div className="o-form-card__actions">
        <button type="button" className="o-btn o-btn--ghost" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="o-btn o-btn--lime">{submitLabel}</button>
      </div>
    </form>
  );
}
