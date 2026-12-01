import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { capitalize, hhmm, longDate, minutes, money } from '../lib/format';
import { LineItems } from './LineItems';

/** Contenido del resumen: se usa en el panel inferior (celular) y en el panel lateral (escritorio). */
export function SummaryContent({ onNavigate }: { onNavigate?: () => void }) {
  const { summary, size, slot } = useStore();
  const navigate = useNavigate();
  const n = summary?.lines.length ?? 0;

  if (n === 0) {
    return (
      <div className="empty">
        <p>Aún no has seleccionado servicios.</p>
        <button
          className="btn outline"
          onClick={() => {
            onNavigate?.();
            navigate('/servicios');
          }}
        >
          Ver servicios
        </button>
      </div>
    );
  }

  return (
    <>
      <p className="small muted" style={{ margin: '0 0 4px' }}>
        Con Yunior Amanas{size ? ` · Talla ${size}` : ''}
      </p>
      {slot && (
        <p className="small" style={{ margin: '0 0 4px', fontWeight: 500 }}>
          {capitalize(longDate(slot.date))}, {hhmm(slot.min)} hrs
        </p>
      )}
      <LineItems />
      <div className="totals">
        <span>Total estimado · {minutes(summary!.duration)}</span>
        <span>{money(summary!.total)}</span>
      </div>
      <p className="small muted">Precio final según evaluación del cabello. Todos los servicios incluyen lavado profesional.</p>
    </>
  );
}
