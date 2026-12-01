import { Crown, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { mapsUrl, SALON, whatsappUrl } from '../lib/links';
import { BottomBar } from '../components/BottomBar';
import { ServicesTab } from './tabs/ServicesTab';
import { SpecialistTab } from './tabs/SpecialistTab';
import { SearchTab } from './tabs/SearchTab';
import { InfoTab } from './tabs/InfoTab';
import { useRef, useState } from 'react';

export type HomeTab = 'servicios' | 'especialista' | 'buscar' | 'informacion';

const TABS: { id: HomeTab; label: string; path: string }[] = [
  { id: 'servicios', label: 'Servicios', path: '/servicios' },
  { id: 'especialista', label: 'Especialista', path: '/especialista' },
  { id: 'buscar', label: 'Buscar', path: '/buscar' },
  { id: 'informacion', label: 'Información', path: '/informacion' },
];

export function Home({ tab }: { tab: HomeTab }) {
  const { settings, summary, setSheetOpen, showToast } = useStore();
  const navigate = useNavigate();
  const sizeRef = useRef<HTMLDivElement>(null);
  const [sizeError, setSizeError] = useState(false);
  const n = summary?.lines.length ?? 0;

  const focusSize = () => {
    setSizeError(true);
    if (tab !== 'servicios') navigate('/servicios');
    // esperar a que se pinte la pestaña de servicios
    requestAnimationFrame(() => {
      sizeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      sizeRef.current?.focus({ preventScroll: true });
    });
  };

  const onContinue = () => {
    if (!summary || n === 0) {
      showToast('Selecciona al menos un servicio para continuar.');
      return;
    }
    if (summary.missingSize) {
      showToast('Elige el largo de tu cabello (talla) para continuar.');
      focusSize();
      return;
    }
    navigate('/fecha');
  };

  return (
    <>
      <header className="cover" style={{ backgroundImage: "linear-gradient(160deg, rgba(42,37,32,.35), rgba(17,17,17,.35)), url('/images/salon.jpg'), linear-gradient(160deg, #2a2520, #111)" }}>
        <h1 className="logo">
          <Crown size={28} strokeWidth={1.8} aria-hidden="true" />
          Amanas
        </h1>
        <p className="tagline">Invierte en tu cabello, es la corona que nunca te quitas.</p>
      </header>

      <section className="salon-info" aria-label="Datos del salón">
        <h2>Amanas Salón de Belleza</h2>
        <p className="address">
          <MapPin size={18} aria-hidden="true" style={{ flex: 'none', marginTop: 2 }} />
          <span>
            {SALON.address}.{' '}
            <a href={mapsUrl} target="_blank" rel="noopener">
              Ver en Google Maps
            </a>
          </span>
        </p>
        <div className="row-actions">
          <a className="btn green" href={whatsappUrl('Hola Amanas 👑 ')} target="_blank" rel="noopener">
            <MessageCircle size={18} /> Escríbenos
          </a>
        </div>
      </section>

      {settings?.promoActive && (
        <div className="promo" role="note">
          <Sparkles size={20} aria-hidden="true" />
          <span>{settings.promoText}</span>
        </div>
      )}

      <nav className="tabs" aria-label="Secciones">
        <Link className="pill" to="/servicios" aria-current={tab === 'servicios' ? 'page' : undefined}>
          Servicios
        </Link>
        <Link className="pill" to="/especialista" aria-current={tab === 'especialista' ? 'page' : undefined}>
          Especialista
        </Link>
        <button className="pill" onClick={() => setSheetOpen(true)}>
          Tus servicios ({n})
        </button>
        {TABS.slice(2).map((t) => (
          <Link key={t.id} className="pill" to={t.path} aria-current={tab === t.id ? 'page' : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>

      <main>
        {tab === 'servicios' && <ServicesTab sizeRef={sizeRef} sizeError={sizeError} onNeedSize={focusSize} clearSizeError={() => setSizeError(false)} />}
        {tab === 'especialista' && <SpecialistTab />}
        {tab === 'buscar' && <SearchTab onNeedSize={focusSize} />}
        {tab === 'informacion' && <InfoTab />}
      </main>

      <BottomBar onPrimary={onContinue} />
    </>
  );
}
