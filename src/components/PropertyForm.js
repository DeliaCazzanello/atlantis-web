import { useCallback, useEffect, useRef, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import SelectField from './SelectField';
import ZoneField from './ZoneField';
import { PROPERTY_TYPES } from '../lib';
import './PropertyForm.css';

// Operación del formulario → filas de inmueble_modalidad (tipo_operacion = 'venta' | 'alquiler').
const OPERATIONS = [
  ['venta', 'Venta'],
  ['alquiler', 'Alquiler'],
  ['ambos', 'Venta y alquiler'],
];
const OPERATION_KEYS = { venta: ['venta'], alquiler: ['alquiler'], ambos: ['venta', 'alquiler'] };
const PRICE_LABEL = { venta: 'Precio de venta ($)', alquiler: 'Precio de alquiler ($/mes)' };

const METROS_MAX = 99999999.99; // metros_cuadrados es numeric(10, 2)
const EMPTY = {
  titulo: '', tipo: PROPERTY_TYPES[0], operacion: 'venta', precioVenta: '', precioAlquiler: '',
  metros: '', habitaciones: '', banos: '', ubicacion: '', descripcion: '',
};

const digits = (value) => value.replace(/\D/g, '');
// Número con coma decimal y hasta dos decimales: "85,5". Un punto se toma como coma (teclados sin coma).
const decimal = (value) => value.replace(/\./g, ',').replace(/[^\d,]/g, '').match(/^\d*(,\d{0,2})?/)[0];
// Precio escrito o pegado: "350,50" y "350.50" son decimales; "1.250.000" (puntos de miles) se lee como 1250000.
const priceText = (value) => decimal(/^\d{1,3}(\.\d{3})+(,\d*)?$/.test(value) ? value.replace(/\./g, '') : value);
const toNumber = (value) => Number(value.replace(',', '.'));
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
      precioVenta: text(p.prices.venta).replace('.', ','),
      precioAlquiler: text(p.prices.alquiler).replace('.', ','),
      metros: text(p.area).replace('.', ','),
      habitaciones: text(p.rooms),
      banos: text(p.baths),
      ubicacion: p.location,
      descripcion: p.description ?? '',
    },
    images: (p.images ?? p.photos ?? [p.photo]).map((url) => ({ url, file: null })),
  };
}
// Precio con puntos de miles y hasta dos decimales con coma: "350.000,50". Mientras se escribe se ve tal cual (ver editing).
const money = (value) => {
  if (!value) return '';
  const [int, dec] = value.split(',');
  return Number(int || 0).toLocaleString('de-DE') + (dec === undefined ? '' : `,${dec}`);
};
const priceKey = (op) => (op === 'venta' ? 'precioVenta' : 'precioAlquiler');

// Validación rápida en el navegador.
function validate(form) {
  if (!form.titulo.trim()) return 'Escribe un título para el inmueble.';
  if (!form.ubicacion.trim()) return 'Escribe la ubicación.';
  const metros = toNumber(form.metros);
  if (form.metros && (!metros || metros > METROS_MAX)) return 'Revisa los metros cuadrados (un número mayor que 0).';
  if (Number(form.habitaciones) > 50 || Number(form.banos) > 50) return 'Revisa la cantidad de habitaciones y baños.';
  const missing = OPERATION_KEYS[form.operacion].find((op) => !toNumber(form[priceKey(op)]));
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
    metros_cuadrados: form.metros ? toNumber(form.metros) : null,
    habitaciones: optional(form.habitaciones),
    baños: optional(form.banos),
    ubicacion: form.ubicacion.trim(),
    // Archivos nuevos por subir y URLs de fotos que ya existían.
    imagenes: images.map((img) => img.file ?? img.url),
    modalidades: OPERATION_KEYS[form.operacion].map((op) => ({ tipo_operacion: op, precio: toNumber(form[priceKey(op)]) })),
  };
}

// initial: { values, images } de propertyToForm para editar; sin él, formulario vacío para registrar.
export default function PropertyForm({ initial, submitLabel = 'Registrar inmueble', onSubmit, onCancel }) {
  const [form, setForm] = useState(initial?.values ?? EMPTY);
  const [images, setImages] = useState(initial?.images ?? []); // { file, url }; file null = foto ya existente
  const [editing, setEditing] = useState(''); // precio que se está escribiendo
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const cancelConfirm = useCallback(() => setConfirming(false), []);
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // Libera las vistas previas que sigan abiertas al cerrar el formulario (las quitadas se liberan al quitarlas).
  const imagesRef = useRef(images);
  imagesRef.current = images;
  useEffect(() => () => imagesRef.current.filter((img) => isLocalPreview(img.url)).forEach((img) => URL.revokeObjectURL(img.url)), []);

  // Desde el selector o arrastradas: un drop salta el accept del input, por eso se filtra por tipo.
  function addFiles(fileList) {
    const files = [...fileList].filter((f) => f.type.startsWith('image/'));
    setImages((list) => [...list, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  }

  function addImages(e) {
    addFiles(e.target.files);
    e.target.value = ''; // permite volver a elegir el mismo archivo
  }

  // Ctrl+V en cualquier parte del formulario: si el portapapeles trae imágenes se agregan; el texto se pega normal.
  function pasteImages(e) {
    if (![...e.clipboardData.files].some((f) => f.type.startsWith('image/'))) return;
    e.preventDefault();
    addFiles(e.clipboardData.files);
  }

  const [dragging, setDragging] = useState(false);
  const dropZone = {
    onDragOver: (e) => { e.preventDefault(); setDragging(true); },
    // Solo al salir de la zona, no al pasar sobre una foto de adentro.
    onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); },
    onDrop: (e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); },
  };

  function removeImage(url) {
    if (isLocalPreview(url)) URL.revokeObjectURL(url);
    setImages((list) => list.filter((img) => img.url !== url));
  }

  // onSubmit es async: si falla, el error sale aquí.
  function handleSubmit(e) {
    e.preventDefault();
    const problem = validate(form);
    setError(problem);
    if (problem) return;
    if (initial) setConfirming(true); // editar pide confirmación; registrar no
    else save();
  }

  async function save() {
    setConfirming(false);
    setSaving(true);
    try {
      await onSubmit(toPayload(form, images));
    } catch (err) {
      setError(err.userMessage ?? 'No se pudo guardar el inmueble. Revisa tu conexión e intenta de nuevo.');
      setSaving(false);
    }
  }

  const numberField = (name, label, placeholder, parse = digits) => (
    <div className="o-field">
      <label className="o-field__label" htmlFor={`property-${name}`}>{label}</label>
      <input
        id={`property-${name}`}
        className="o-field__input"
        inputMode={parse === decimal ? 'decimal' : 'numeric'}
        placeholder={placeholder}
        value={form[name]}
        onChange={(e) => set(name, parse(e.target.value))}
      />
    </div>
  );

  return (
    <form className="c-property-form" onSubmit={handleSubmit} onPaste={pasteImages} noValidate>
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
              inputMode="decimal"
              placeholder={op === 'venta' ? '100.000' : '500'}
              value={editing === priceKey(op) ? form[priceKey(op)] : money(form[priceKey(op)])}
              onChange={(e) => set(priceKey(op), priceText(e.target.value))}
              onFocus={() => setEditing(priceKey(op))}
              onBlur={() => setEditing('')}
            />
          </div>
        ))}

        <ZoneField
          id="property-ubicacion"
          label="Ubicación"
          placeholder="Alta Vista, Puerto Ordaz"
          value={form.ubicacion}
          onChange={(v) => set('ubicacion', v)}
        />

        {numberField('metros', 'Metros cuadrados (opcional)', '1250,50', decimal)}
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
          <ul
            className={`c-property-form__photos ${dragging ? 'is-dragging' : ''}`}
            aria-labelledby="property-fotos-label"
            {...dropZone}
          >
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
          <p className="o-form-card__hint">Toca Agregar fotos para elegirlas de tu galería o cámara (en computador también puedes arrastrarlas o pegarlas con Ctrl+V). La primera será la portada del inmueble.</p>
        </div>
      </div>

      {error && <p className="o-form-card__error" role="alert">{error}</p>}
      <div className="o-form-card__actions">
        <button type="button" className="o-btn o-btn--ghost" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="o-btn o-btn--lime" disabled={saving}>{saving ? 'Guardando…' : submitLabel}</button>
      </div>
      {confirming && (
        <ConfirmDialog title="Guardar cambios" confirmLabel="Guardar cambios" onConfirm={save} onCancel={cancelConfirm}>
          ¿Seguro que quieres guardar los cambios de <strong>{form.titulo.trim()}</strong>?
        </ConfirmDialog>
      )}
    </form>
  );
}
