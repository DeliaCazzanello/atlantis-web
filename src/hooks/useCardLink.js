import { useLocation, useNavigate } from 'react-router-dom';

// Tarjeta que abre una página: clic en cualquier parte (salvo sus botones/enlaces) navega a linkTo.
// state.from guarda la lista de origen para que "Volver" regrese a ella. El teclado usa el enlace visible de la tarjeta.
export default function useCardLink(linkTo) {
  const navigate = useNavigate();
  const location = useLocation();
  const state = { from: location.pathname + location.search };
  const onClick = (e) => {
    if (linkTo && !e.target.closest('a, button')) navigate(linkTo, { state });
  };
  return { state, onClick };
}
