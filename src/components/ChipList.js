// Lista de etiquetas blancas (preferencias, filtros aplicados).
export default function ChipList({ label, items }) {
  return (
    <ul className="o-chip-group o-chip-group--list" aria-label={label}>
      {items.map((text) => <li key={text} className="o-chip o-chip--surface">{text}</li>)}
    </ul>
  );
}
