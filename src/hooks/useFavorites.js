import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import { addFavorite, getFavoriteIds, removeFavorite } from '../services/favorites';

// Sin proveedor no se puede guardar.
const FavoritesContext = createContext({ enabled: false, has: () => false, toggle: () => {} });

// toggle(id, title): guardar es inmediato; quitar pide confirmar (title sale en la pregunta).

// Guardar y quitar se ven al instante; si la base falla se deshace.
export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(() => new Set());
  const [removing, setRemoving] = useState(null); // { id, title } por confirmar
  const cancelRemove = useCallback(() => setRemoving(null), []);

  useEffect(() => {
    let active = true;
    // si falla, los marcadores quedan vacíos
    getFavoriteIds().then((list) => active && setIds(new Set(list)), () => {});
    return () => { active = false; };
  }, []);

  const change = useCallback((id, on) => setIds((s) => { const next = new Set(s); if (on) next.add(id); else next.delete(id); return next; }), []);

  const toggle = useCallback((id, title) => {
    if (ids.has(id)) return setRemoving({ id, title });
    change(id, true);
    addFavorite(id).catch(() => change(id, false));
  }, [ids, change]);

  function confirmRemove() {
    const { id } = removing;
    setRemoving(null);
    change(id, false);
    removeFavorite(id).catch(() => change(id, true));
  }

  const value = useMemo(() => ({ enabled: true, has: (id) => ids.has(id), toggle }), [ids, toggle]);
  return (
    <FavoritesContext.Provider value={value}>
      {children}
      {removing && (
        <ConfirmDialog title="Quitar de guardados" confirmLabel="Quitar de guardados" danger onConfirm={confirmRemove} onCancel={cancelRemove}>
          ¿Seguro que quieres quitar <strong>{removing.title}</strong> de tus inmuebles guardados?
        </ConfirmDialog>
      )}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);
