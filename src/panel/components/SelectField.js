import Icon from './Icon';

// Selector con etiqueta. options: [[valor, texto]]; placeholder agrega una opción vacía al inicio (p. ej. "Todos").
export default function SelectField({ id, label, value, onChange, options, placeholder }) {
  return (
    <div className="po-field">
      <label className="po-field__label" htmlFor={id}>{label}</label>
      <div className="po-field__control">
        <select id={id} className="po-field__input" value={value} onChange={(e) => onChange(e.target.value)}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
        </select>
        <span className="po-field__icon"><Icon name="chevron" size={16} /></span>
      </div>
    </div>
  );
}
