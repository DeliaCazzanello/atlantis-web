// Controlado (value + onChange) o no controlado (defaultValue); el resto de props va al <select>.
// className: modificadores del campo, p. ej. "o-field--filter".
export default function SelectField({ id, label, options, onChange, className, ...rest }) {
  return (
    <div className={className ? `o-field ${className}` : 'o-field'}>
      <label className="o-field__label" htmlFor={id}>{label}</label>
      <div className="o-field__control">
        <select
          id={id}
          className="o-field__input o-field__input--select"
          onChange={onChange && ((e) => onChange(e.target.value))}
          {...rest}
        >
          {options.map(([v, text]) => (
            <option key={v} value={v}>{text}</option>
          ))}
        </select>
        <img className="o-field__icon" src="/img/icons/chevron-down.svg" alt="" width="18" height="18" />
      </div>
    </div>
  );
}
