import { Check, Clock, MessageCircle, Plus } from 'lucide-react';
import { useStore } from '../lib/store';
import { needsSize, priceView } from '../lib/pricing';
import { quoteText, whatsappUrl } from '../lib/links';
import type { Category, Service } from '../lib/types';

interface Props {
  service: Service;
  category: Category;
  /** se llama cuando se intenta agregar un servicio por talla sin talla elegida */
  onNeedSize: () => void;
}

export function ServiceCard({ service, category, onNeedSize }: Props) {
  const { settings, size, inCart, toggle, setVariant } = useStore();
  if (!settings) return null;
  const item = inCart(service.id);
  const selected = !!item;
  const variantId = item?.variantId ?? service.variants?.[0]?.id;
  const pv = priceView(service, category, settings, size, variantId);
  const isQuote = service.priceType === 'quote';
  const promo = !!pv.original;

  const onAdd = () => {
    if (!selected && needsSize(service) && !size) {
      onNeedSize();
      return;
    }
    toggle(service.id, variantId);
  };

  return (
    <div className={`card svc${selected ? ' selected' : ''}`}>
      {!isQuote && (
        <button
          className="add-btn"
          aria-pressed={selected}
          onClick={onAdd}
          aria-label={selected ? `Quitar ${service.name}` : `Agregar ${service.name}`}
        >
          {selected ? <Check size={20} /> : <Plus size={20} />}
        </button>
      )}
      <div className="svc-main">
        <h3 className="svc-name">{service.name}</h3>
        <div className="svc-meta">
          <span className="dur">
            <Clock size={14} aria-hidden="true" />
            <span className="sr-only">Duración:</span> {pv.durationLabel}
          </span>
          <span className="price">
            {pv.original && <s aria-label={`Antes ${pv.original}`}>{pv.original}</s>}
            {pv.label}
          </span>
          {promo && <span className="badge">-{settings.promoPercent}%</span>}
        </div>
        {service.note && <p className="svc-note">{service.note}</p>}
        {needsSize(service) && !size && !isQuote && <p className="svc-note">Precio según talla · elige tu talla arriba.</p>}

        {service.variants && service.variants.length > 1 && (
          <div className="variants" role="group" aria-label={`Marca para ${service.name}`}>
            {service.variants.map((v) => (
              <button
                key={v.id}
                className="variant"
                aria-pressed={variantId === v.id}
                onClick={() => {
                  if (selected) setVariant(service.id, v.id);
                  else if (needsSize(service) && !size) onNeedSize();
                  else toggle(service.id, v.id);
                }}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        {isQuote && (
          <>
            <a
              className="btn green small quote-btn"
              href={whatsappUrl(quoteText(service.name))}
              target="_blank"
              rel="noopener"
            >
              <MessageCircle size={18} /> Cotizar por WhatsApp
            </a>
            <p className="svc-note">Se paga un abono del 30% después de confirmar la cotización.</p>
          </>
        )}
      </div>
    </div>
  );
}
