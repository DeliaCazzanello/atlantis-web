import { budgetLabels, specLabels } from '../lib';
import './SearchRow.css';

export default function SearchRow({ search }) {
  const chips = [...specLabels(search.filters), ...budgetLabels(...search.filters.budget)];
  return (
    <article className="o-card c-search-row">
      <p className="c-search-row__date">
        <span>{search.date}</span>
        <span>{search.time}</span>
      </p>
      <div className="o-chip-group c-search-row__chips">
        {chips.map((text) => <span key={text} className="o-chip">{text}</span>)}
      </div>
    </article>
  );
}
