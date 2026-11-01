import { Link } from 'react-router-dom';
import { Breadcrumb } from './Layout';
import './PageNav.css';

// Migas de pan y, si se pasa back ({ to, label }), el botón para volver.
export default function PageNav({ items, back }) {
  return (
    <div className="c-page-nav">
      <Breadcrumb items={items} />
      {back && (
        <Link className="o-btn o-btn--ghost o-btn--normal-case" to={back.to}>
          <img src="/img/icons/chevron-left.svg" alt="" width="18" height="18" /> {back.label}
        </Link>
      )}
    </div>
  );
}
