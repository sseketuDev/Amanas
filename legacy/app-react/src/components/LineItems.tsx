import { X } from 'lucide-react';
import { useStore } from '../lib/store';
import { minutes } from '../lib/format';

/** Lista de servicios seleccionados con ✕ para quitar. */
export function LineItems({ removable = true }: { removable?: boolean }) {
  const { summary, remove } = useStore();
  if (!summary) return null;
  return (
    <div>
      {summary.lines.map((l) => (
        <div className="line-item" key={l.serviceId}>
          <div className="grow">
            <div className="name">
              {l.name}
              {l.variant ? ` · ${l.variant}` : ''}
            </div>
            <div className="small muted">
              {l.duration ? minutes(l.duration) : 'Selecciona tu talla'} · {l.priceLabel}
            </div>
          </div>
          {removable && (
            <button className="icon-btn" onClick={() => remove(l.serviceId)} aria-label={`Quitar ${l.name}`}>
              <X size={18} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
