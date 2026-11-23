import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SelectField from './SelectField';
import ZoneField from './ZoneField';
import { PROPERTY_TYPES } from '../lib';
import './SearchForm.css';

const toOptions = (values) => values.map((v) => [v, v]);

// name = clave en la URL de resultados (/inmuebles?tipo=…); el valor es el mismo texto que se muestra.
const SEARCH_FIELDS = [
  { name: 'tipo', label: 'Propiedad', options: toOptions(PROPERTY_TYPES) },
  { name: 'zona', label: 'Zona' }, // ZoneField
  { name: 'hab', label: 'Habitaciones', options: [['', 'Cualquiera'], ...toOptions([1, 2, 3, 4, 5])] },
  { name: 'banos', label: 'Baños', options: [['', 'Cualquiera'], ...toOptions([1, 2, 3, 4])] },
];

const BUDGET_FIELDS = [
  { name: 'min', label: 'Presupuesto Mín.', placeholder: '$150.000' },
  { name: 'max', label: 'Presupuesto Máx.', placeholder: '$600.000' },
];

export default function SearchForm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [zona, setZona] = useState(params.get('zona') ?? '');

  function handleSearch(e) {
    e.preventDefault();
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget)) {
      // Presupuesto: solo dígitos, así "$150.000" y "150000" valen lo mismo.
      const clean = key === 'min' || key === 'max' ? value.replace(/\D/g, '') : value;
      if (clean) query.set(key, clean);
    }
    navigate(`/inmuebles?${query}`);
  }

  return (
    <form className="c-search" onSubmit={handleSearch}>
      {SEARCH_FIELDS.map((f) => (f.name === 'zona' ? (
        <ZoneField key={f.name} id="search-zona" name="zona" label={f.label} value={zona} onChange={setZona} className="o-field--filter" />
      ) : (
        <SelectField
          key={f.name}
          id={`search-${f.name}`}
          name={f.name}
          label={f.label}
          options={f.options}
          defaultValue={params.get(f.name) ?? f.defaultValue}
          className="o-field--filter"
        />
      )))}
      {BUDGET_FIELDS.map((f) => (
        <div key={f.name} className="o-field o-field--filter">
          <label className="o-field__label" htmlFor={`search-${f.name}`}>{f.label}</label>
          <input
            id={`search-${f.name}`}
            name={f.name}
            className="o-field__input"
            inputMode="numeric"
            placeholder={f.placeholder}
            defaultValue={params.get(f.name) ?? ''}
          />
        </div>
      ))}
      <button type="submit" className="o-btn o-btn--navy c-search__submit">
        <img src="/img/icons/search.svg" alt="" width="16" height="16" /> Buscar
      </button>
    </form>
  );
}
