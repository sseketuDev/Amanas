import { forwardRef } from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../lib/store';
import { sizePhotoText, whatsappUrl } from '../lib/links';
import type { SizeId } from '../lib/types';

// Largo del cabello (coordenada y) en la ilustración, de Ss a XxL.
const HAIR_END: Record<SizeId, number> = { Ss: 17, S: 25, M: 30, L: 36, XL: 41, XxL: 46 };

export function SizeIcon({ size }: { size: SizeId }) {
  const y = HAIR_END[size];
  return (
    <svg width="34" height="40" viewBox="0 0 40 48" fill="none" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      {/* hombros */}
      <path d="M5 47c0-9 6-14 15-14s15 5 15 14" stroke="#bdbdbd" />
      {/* cabello: llega hasta y */}
      <path
        d={`M11.5 14C11.5 7 15 3.5 20 3.5S28.5 7 28.5 14L${y > 30 ? 30 : 29} ${y}Q20 ${y + 2} ${y > 30 ? 10 : 11} ${y}Z`}
        fill="currentColor"
        fillOpacity=".28"
        stroke="currentColor"
      />
      {/* rostro */}
      <ellipse cx="20" cy="15" rx="5.5" ry="6.5" fill="#fff" stroke="#bdbdbd" />
    </svg>
  );
}

interface Props {
  error?: boolean;
}

export const SizeSelector = forwardRef<HTMLDivElement, Props>(function SizeSelector({ error }, ref) {
  const { catalog, size, setSize } = useStore();
  if (!catalog) return null;
  return (
    <div ref={ref} className={`size-box${error ? ' error' : ''}`} tabIndex={-1} aria-labelledby="size-title">
      <h2 id="size-title" className="section-title">
        Largo de tu cabello (talla)
      </h2>
      <p className="small muted" style={{ margin: 0 }}>
        Obligatorio para los servicios cuyo precio depende del largo.
      </p>
      <div className="size-grid" role="group" aria-label="Talla de cabello">
        {catalog.sizes.map((s) => (
          <button
            key={s.id}
            className="size-opt"
            aria-pressed={size === s.id}
            onClick={() => setSize(size === s.id ? null : s.id)}
            aria-label={`Talla ${s.label}: ${s.help}`}
          >
            <SizeIcon size={s.id} />
            <strong>{s.label}</strong>
            <span>{s.help}</span>
          </button>
        ))}
      </div>
      {error && (
        <p className="err" role="alert" style={{ margin: '10px 0 0' }}>
          Selecciona tu talla para ver el precio y la duración.
        </p>
      )}
      <a className="link-btn small" href={whatsappUrl(sizePhotoText)} target="_blank" rel="noopener">
        <MessageCircle size={16} /> ¿No sabes tu talla? Mándanos una foto por WhatsApp
      </a>
    </div>
  );
});
