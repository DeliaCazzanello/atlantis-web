import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumb } from './Layout';
import './PageNav.css';

// Enlace que regresa a la página anterior; si se entró directo (sin historial), va a "to".
export function BackLink({ to, children, ...props }) {
  const navigate = useNavigate();
  const hasHistory = useLocation().key !== 'default';
  function handleClick(e) {
    if (!hasHistory || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    navigate(-1);
  }
  return <Link {...props} to={to} onClick={handleClick}>{children}</Link>;
}

// Migas de pan y, si se pasa back ({ to, label }), el botón para volver. label solo se usa sin historial.
export default function PageNav({ items, back }) {
  const hasHistory = useLocation().key !== 'default';
  return (
    <div className="c-page-nav">
      <Breadcrumb items={items} />
      {back && (
        <BackLink className="o-btn o-btn--ghost o-btn--normal-case" to={back.to}>
          <img src="/img/icons/chevron-left.svg" alt="" width="18" height="18" /> {hasHistory ? 'Volver' : back.label}
        </BackLink>
      )}
    </div>
  );
}
