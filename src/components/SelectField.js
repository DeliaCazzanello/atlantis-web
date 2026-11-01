import Icon from './Icon';

export default function SelectField({ id, label, value, options, onChange }) {
  return (
    <div className="o-field">
      <label className="o-field__label" htmlFor={id}>{label}</label>
      <div className="o-field__control">
        <select
          id={id}
          className="o-field__input o-field__input--select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map(([v, text]) => (
            <option key={v} value={v}>{text}</option>
          ))}
        </select>
        <span className="o-field__icon"><Icon name="chevron" size={14} /></span>
      </div>
    </div>
  );
}
