import Modal from './Modal';
import './ConfirmDialog.css';

// Pide confirmar un cambio antes de hacerlo. children: el mensaje ("¿Seguro que…?").
// onCancel debe ser estable (useCallback): Modal lo usa como dependencia. error: fallo de la acción confirmada, si el diálogo sigue abierto.
export default function ConfirmDialog({ title, confirmLabel, danger = false, busy = false, error = '', onConfirm, onCancel, children }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="c-confirm">
        <p>{children}</p>
        {error && <p className="o-form-card__error" role="alert">{error}</p>}
        <div className="o-form-card__actions">
          <button type="button" className="o-btn o-btn--ghost" onClick={onCancel}>Cancelar</button>
          <button type="button" className={`o-btn ${danger ? 'o-btn--danger' : 'o-btn--lime'}`} onClick={onConfirm} disabled={busy}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
