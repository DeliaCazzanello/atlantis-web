import { useState } from 'react';
import './Gallery.css';

const MAX_THUMBS = 4;

// Foto principal + miniaturas; al elegir una miniatura pasa a ser la principal.
// children: elementos superpuestos a la foto principal (p. ej. el botón de guardar).
export default function Gallery({ photos, alt, children }) {
  const [active, setActive] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const thumbs = showAll ? photos : photos.slice(0, MAX_THUMBS);
  const hidden = photos.length - thumbs.length;

  return (
    <div className="c-gallery">
      <div className="c-gallery__stage">
        <img className="c-gallery__main" src={photos[active]} alt={alt} />
        {children}
      </div>
      {photos.length > 1 && (
        <ul className="c-gallery__thumbs">
          {thumbs.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                className={`c-gallery__thumb${i === active ? ' c-gallery__thumb--active' : ''}`}
                onClick={() => {
                  setActive(i);
                  if (hidden > 0 && i === thumbs.length - 1) setShowAll(true);
                }}
                aria-label={
                  hidden > 0 && i === thumbs.length - 1
                    ? `Ver las ${photos.length} fotos`
                    : `Ver foto ${i + 1} de ${photos.length}`
                }
                aria-pressed={i === active}
              >
                <img className="c-gallery__thumb-img" src={src} alt="" />
                {hidden > 0 && i === thumbs.length - 1 && <span className="c-gallery__more">+{hidden}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
