import { useEffect, useState, type RefObject } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../../lib/store';
import { SizeSelector } from '../../components/SizeSelector';
import { ServiceCard } from '../../components/ServiceCard';

interface Props {
  sizeRef: RefObject<HTMLDivElement>;
  sizeError: boolean;
  onNeedSize: () => void;
  clearSizeError: () => void;
}

export function ServicesTab({ sizeRef, sizeError, onNeedSize, clearSizeError }: Props) {
  const { catalog, size, cart } = useStore();
  const [open, setOpen] = useState<Record<string, boolean>>({ cortes: true });

  useEffect(() => {
    if (size) clearSizeError();
  }, [size, clearSizeError]);

  if (!catalog) return null;

  return (
    <div className="section">
      <SizeSelector ref={sizeRef} error={sizeError && !size} />

      <p className="small muted" style={{ margin: '14px 0 0' }}>
        Todos los servicios incluyen lavado profesional.
      </p>

      <div className="accordion">
        {catalog.categories.map((c) => {
          const services = c.services.filter((s) => s.active !== false);
          if (!services.length) return null;
          const isOpen = !!open[c.id];
          const selected = services.filter((s) => cart.some((i) => i.serviceId === s.id)).length;
          return (
            <div key={c.id}>
              <button
                className="acc-head"
                aria-expanded={isOpen}
                aria-controls={`cat-${c.id}`}
                onClick={() => setOpen((o) => ({ ...o, [c.id]: !isOpen }))}
              >
                <span>
                  {c.name}
                  <span className="count">
                    {selected ? `${selected} seleccionado${selected > 1 ? 's' : ''}` : `${services.length}`}
                  </span>
                </span>
                <ChevronDown size={20} aria-hidden="true" />
              </button>
              {isOpen && (
                <div className="acc-body" id={`cat-${c.id}`}>
                  {c.note && <p className="acc-note">{c.note}</p>}
                  {services.map((s) => (
                    <ServiceCard key={s.id} service={s} category={c} onNeedSize={onNeedSize} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
