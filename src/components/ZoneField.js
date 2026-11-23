import { useEffect, useState } from 'react';
import Icon from './Icon';
import { findZone, normalizeText } from '../lib';
import { getZones } from '../services/properties';
import './ZoneField.css';

const MAX_RESULTS = 8;

// Buscador de zonas ya registradas, sin importar tildes ni mayúsculas.
// Al salir del campo toma la zona existente equivalente. Vacío = cualquier zona.
export default function ZoneField({ id, label, name, value, onChange, className = '', placeholder = 'Cualquiera' }) {
  const [zones, setZones] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1); // opción resaltada con el teclado

  useEffect(() => {
    let alive = true;
    // si falla, queda como texto libre
    getZones().then((list) => alive && setZones(list), () => {});
    return () => { alive = false; };
  }, []);

  const query = normalizeText(value);
  const matches = zones.filter((z) => normalizeText(z).includes(query)).slice(0, MAX_RESULTS);
  const showList = open && matches.length > 0;

  function choose(text) {
    onChange(text);
    setOpen(false);
    setActive(-1);
  }

  function settle() {
    const same = findZone(zones, value);
    if (same && same !== value) onChange(same);
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!matches.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setOpen(true);
      setActive((i) => (i < 0 ? (step > 0 ? 0 : matches.length - 1) : (i + step + matches.length) % matches.length));
    } else if (e.key === 'Enter' && showList && active >= 0) {
      e.preventDefault(); // sin opción resaltada, Enter envía el formulario
      choose(matches[active]);
    } else if (e.key === 'Escape' && showList) {
      e.stopPropagation(); // cierra la lista, no el modal
      setOpen(false);
    }
  }

  return (
    <div className={`o-field c-zone ${className}`}>
      <label className="o-field__label" htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        className="o-field__input"
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={showList && active >= 0 ? `${id}-${active}` : undefined}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          settle();
        }}
        onKeyDown={onKeyDown}
      />
      {showList && (
        <ul id={`${id}-list`} role="listbox" aria-label="Zonas con inmuebles" className="c-zone__list">
          {matches.map((z, i) => (
            <li
              key={z}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`c-zone__option${i === active ? ' is-active' : ''}`}
              // mousedown: elige antes de que el campo pierda el foco
              onMouseDown={(e) => {
                e.preventDefault();
                choose(z);
              }}
            >
              <Icon name="pin" size={14} /> {z}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
