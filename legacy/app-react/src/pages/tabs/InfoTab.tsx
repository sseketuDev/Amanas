import { ChevronDown, Clock, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../../lib/store';
import { instagramUrl, mapsEmbedUrl, mapsUrl, SALON, whatsappUrl } from '../../lib/links';
import { SizeIcon } from '../../components/SizeSelector';

const FAQ: { q: string; a: string }[] = [
  {
    q: '¿Cuánto dura un alisado?',
    a: 'Un alisado Keraliss o Fullcacao dura entre 2 y 3 meses con el cuidado adecuado. Recomendamos shampoo sin sal, evitar el agua caliente y usar mascarilla una vez por semana para prolongar el resultado.',
  },
  {
    q: '¿Qué marcas usan?',
    a: 'Trabajamos con marcas profesionales como Elgon, Davines, Salerm y la línea Premium de Wella. Garantizan un resultado profesional, mayor duración del color y mínimo daño al cabello, con distintas gamas para adaptarnos a tu presupuesto.',
  },
  {
    q: '¿Cada cuánto debo cortarme el cabello?',
    a: 'Lo recomendable para dama es un mínimo de 30 días si no quieres perder la forma, y un máximo de 90 días si lo estás dejando crecer. Depende de si tu cabello se ve florecido o sientes las puntas dañadas (porosas).',
  },
  {
    q: '¿Cada cuánto se lava el cabello?',
    a: 'Lo ideal es día por medio, con agua templada (nunca caliente) y shampoo profesional; los de supermercado contienen parabenos y siliconas que maltratan la fibra capilar. Usa acondicionador en cada lavado y mascarilla una vez por semana. Seca con toalla sin frotar, apretando de raíz a punta, y desenreda de abajo hacia arriba con un buen peine o cepillo.',
  },
  {
    q: '¿Cómo cuidar un balayage o una decoloración?',
    a: 'Usa shampoos profesionales libres de sulfatos y siliconas, y evita el agua muy caliente porque degrada los pigmentos. Desenreda con peine de diente ancho o cepillo especial. Evita las herramientas de calor (secador, plancha, onduladores) y, si las usas, aplica siempre protector térmico. Después de una decoloración evita los alisados con formaldehído y hazte una hidratación al menos cada 30 días.',
  },
  {
    q: '¿Se pide abono?',
    a: 'Para los especiales de color (babylight, ombré, brulée, tonos fantasía) se paga un abono del 30% después de confirmar la cotización por WhatsApp.',
  },
];

const BRANDS = ['Wella', 'Elgon', 'Davines', 'Salerm'];

export function InfoTab() {
  const { settings, catalog } = useStore();
  return (
    <div className="section info-grid">
      <div className="info-block full">
        <h2>Dirección</h2>
        <div className="info-row">
          <MapPin size={18} aria-hidden="true" />
          <a href={mapsUrl} target="_blank" rel="noopener">
            {SALON.address}
          </a>
        </div>
        <iframe className="map" title="Mapa de Amanas Salón de Belleza" src={mapsEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>

      <div className="info-block">
        <h2>Horario y contacto</h2>
        <div className="info-row">
          <Clock size={18} aria-hidden="true" /> {settings?.hoursText}
        </div>
        <div className="info-row">
          <Phone size={18} aria-hidden="true" />
          <a href={`tel:+${SALON.phone}`}>{SALON.phoneDisplay}</a>
        </div>
        <div className="info-row">
          <MessageCircle size={18} aria-hidden="true" />
          <a href={whatsappUrl()} target="_blank" rel="noopener">
            WhatsApp
          </a>
        </div>
        <div className="info-row">
          <Instagram size={18} aria-hidden="true" />
          <a href={instagramUrl} target="_blank" rel="noopener">
            @{SALON.instagram}
          </a>
        </div>
        <p className="note-box">Manicure, pedicure y depilación: consultar por WhatsApp.</p>
      </div>

      <div className="info-block">
        <h2>Marcas que usamos</h2>
        <div className="brands">
          {BRANDS.map((b) => (
            <div key={b} className="brand">
              {b}
            </div>
          ))}
        </div>
      </div>

      <div className="info-block">
        <h2>Guía de tallas</h2>
        <table className="size-table">
          <tbody>
            {catalog?.sizes.map((s) => (
              <tr key={s.id}>
                <td>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <SizeIcon size={s.id} />
                    {s.label}
                  </span>
                </td>
                <td>{s.help}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">La talla considera principalmente el largo y la densidad del cabello. Si tienes dudas, envíanos una foto por WhatsApp.</p>
      </div>

      <div className="info-block faq full">
        <h2>Preguntas frecuentes</h2>
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>
              {f.q}
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
