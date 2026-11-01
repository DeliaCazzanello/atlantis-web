import { formatPrice } from '../lib';
import './SearchRow.css';

export default function SearchRow({ search }) {
  const { type, zone, baths, rooms, budget } = search.filters;
  return (
    <article className="o-card c-search-row">
      <p className="c-search-row__date">
        {search.date}
        <br />
        {search.time}
      </p>
      <div className="o-chip-group">
        <span className="o-chip">{type}</span>
        <span className="o-chip">{zone}</span>
        <span className="o-chip">{baths} Baños</span>
        <span className="o-chip">{rooms} Hab.</span>
        <span className="o-chip">{formatPrice(budget[0])}</span>
        <span className="o-chip">{formatPrice(budget[1])}</span>
      </div>
    </article>
  );
}
