import { Link } from 'react-router-dom';

// Grupo de pastillas: navegación por rutas (to) o filtro local (onSelect).
export default function PillTabs({ items, active, onSelect, label }) {
  return (
    <div className="o-chip-group" role="tablist" aria-label={label}>
      {items.map((item) => {
        const className = `o-btn o-btn--normal-case ${item.key === active ? 'o-btn--navy' : 'o-btn--ghost'}`;
        const props = { role: 'tab', 'aria-selected': item.key === active, className };
        return item.to ? (
          <Link key={item.key} {...props} to={item.to}>{item.label}</Link>
        ) : (
          <button key={item.key} {...props} type="button" onClick={() => onSelect(item.key)}>{item.label}</button>
        );
      })}
    </div>
  );
}
