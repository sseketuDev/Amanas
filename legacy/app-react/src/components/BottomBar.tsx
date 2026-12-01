import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../lib/store';
import { money, minutes } from '../lib/format';
import { SummaryContent } from './SummaryContent';

/** Columna lateral de escritorio donde se dibuja el panel "Tu reserva". */
export const AsideCtx = createContext<HTMLElement | null>(null);

interface Props {
  label?: string;
  onPrimary: () => void;
  disabled?: boolean;
  busy?: boolean;
}

/**
 * Acción principal del paso.
 * Celular: barra fija inferior con "Continuar" + "Ver resumen".
 * Escritorio: panel lateral fijo con el resumen y el botón principal.
 */
export function BottomBar({ label = 'Continuar', onPrimary, disabled, busy }: Props) {
  const { summary, setSheetOpen } = useStore();
  const aside = useContext(AsideCtx);
  const n = summary?.lines.length ?? 0;
  const primary = (
    <button className="btn block" onClick={onPrimary} disabled={disabled || busy} aria-busy={busy}>
      {busy ? 'Enviando…' : label}
    </button>
  );

  return (
    <>
      <div className="bottom-bar">
        {n > 0 && (
          <div className="bar-total" aria-live="polite">
            <span>
              {n} {n === 1 ? 'servicio' : 'servicios'} · {minutes(summary!.duration)}
            </span>
            <strong>{summary!.total ? money(summary!.total) : '—'}</strong>
          </div>
        )}
        <div className="bottom-bar-inner">
          {primary}
          <button className="btn outline" onClick={() => setSheetOpen(true)}>
            Ver resumen
          </button>
        </div>
      </div>
      {aside &&
        createPortal(
          <div className="side-panel card">
            <h2 className="section-title">Tu reserva ({n})</h2>
            <SummaryContent />
            {primary}
          </div>,
          aside,
        )}
    </>
  );
}
