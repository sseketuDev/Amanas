import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function SpecialistTab() {
  const [open, setOpen] = useState(false);
  return (
    <div className="section">
      <div className="card">
        <button className="spec-card" style={{ border: 0, background: 'none' }} aria-expanded={open} aria-controls="bio" onClick={() => setOpen(!open)}>
          <span className="avatar-y lg" aria-hidden="true">
            Y
          </span>
          <span style={{ flex: 1 }}>
            <span className="svc-name" style={{ display: 'block', fontSize: 16 }}>
              Yunior Amanas
            </span>
            <span className="small muted" style={{ display: 'block' }}>
              Estilista y colorista · Más de 22 años de experiencia
            </span>
            <span className="small muted" style={{ display: 'block' }}>
              Cortes, balayage, colorimetría y maquillaje profesional.
            </span>
          </span>
          <ChevronDown size={20} aria-hidden="true" style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .2s', flex: 'none' }} />
        </button>
        {open && (
          <div className="bio" id="bio">
            <p>
              Yunior comenzó su carrera en Venezuela, donde abrió su primer salón a los 25 años. A los 31 llegó a Chile, trabajó en
              Estilo Venezolano y luego abrió Salón Amanas en Los Andes.
            </p>
          </div>
        )}
      </div>
      <p className="small muted" style={{ marginTop: 12 }}>
        Yunior es el único estilista del salón, así que todas las reservas quedan con él automáticamente.
      </p>
    </div>
  );
}
