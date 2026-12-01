import { useState } from 'react';
import { Calendar, Clock, MapPin, Ruler, Scissors, User, Wallet } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { createBooking, SlotTakenError } from '../lib/api';
import { sendConfirmationEmail } from '../lib/email';
import { salonToUtc } from '../lib/time';
import { capitalize, hhmm, longDate, minutes, money } from '../lib/format';
import { SALON } from '../lib/links';
import { StepHeader } from '../components/StepHeader';
import { BottomBar } from '../components/BottomBar';
import { cleanPhone } from './DetailsStep';

export function ConfirmStep() {
  const { summary, slot, size, customer, setSlot, finish, showToast } = useStore();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);

  if (!summary) return null;
  if (!slot || !summary.lines.length) return <Navigate to="/fecha" replace />;
  if (!customer.accepted || !customer.name) return <Navigate to="/datos" replace />;

  const lines = summary.lines.map(({ serviceId, name, variant, price, priceLabel, duration }) => ({
    serviceId,
    name,
    variant,
    price,
    priceLabel,
    duration,
  }));
  const phone = '+56' + cleanPhone(customer.phone);

  const confirm = async () => {
    setSending(true);
    try {
      await createBooking({
        start_at: new Date(salonToUtc(slot.date, slot.min)).toISOString(),
        end_at: new Date(salonToUtc(slot.date, slot.min + summary.duration)).toISOString(),
        customer_name: customer.name.trim(),
        customer_phone: phone,
        customer_email: customer.email.trim() || null,
        notes: customer.notes.trim() || null,
        size,
        services: lines,
        total_price: summary.total,
        duration_minutes: summary.duration,
      });
      const info = {
        name: customer.name.trim(),
        phone,
        date: slot.date,
        startMin: slot.min,
        duration: summary.duration,
        lines,
        size,
        total: summary.total,
        notes: customer.notes.trim(),
      };
      if (customer.email.trim()) void sendConfirmationEmail(customer.email.trim(), info);
      finish(info);
      navigate('/reserva-confirmada', { replace: true });
    } catch (e) {
      if (e instanceof SlotTakenError) {
        setSlot(null);
        showToast('Esa hora se acaba de ocupar. Elige otra, por favor.');
        navigate('/fecha');
      } else {
        console.error(e);
        showToast('No pudimos guardar tu reserva. Intenta de nuevo o escríbenos por WhatsApp.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <StepHeader step={3} back="/datos" />
      <h1 className="page-title">Resumen y confirmación</h1>
      <div className="section">
        <ul className="summary-list">
          <li>
            <MapPin size={20} aria-hidden="true" />
            <div>
              <div className="k">Sede</div>
              <div className="v">Amanas Salón de Belleza</div>
              <div className="small muted">{SALON.address}</div>
            </div>
          </li>
          <li>
            <Scissors size={20} aria-hidden="true" />
            <div style={{ flex: 1 }}>
              <div className="k">Servicios</div>
              {summary.lines.map((l) => (
                <div key={l.serviceId} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span className="v">
                    {l.name}
                    {l.variant ? ` · ${l.variant}` : ''}
                  </span>
                  <span>{l.priceLabel}</span>
                </div>
              ))}
            </div>
          </li>
          {size && (
            <li>
              <Ruler size={20} aria-hidden="true" />
              <div>
                <div className="k">Talla</div>
                <div className="v">{size}</div>
              </div>
            </li>
          )}
          <li>
            <User size={20} aria-hidden="true" />
            <div>
              <div className="k">Especialista</div>
              <div className="v">Con Yunior Amanas</div>
            </div>
          </li>
          <li>
            <Calendar size={20} aria-hidden="true" />
            <div>
              <div className="k">Fecha y hora</div>
              <div className="v">
                {capitalize(longDate(slot.date))}, {hhmm(slot.min)} hrs
              </div>
            </div>
          </li>
          <li>
            <Clock size={20} aria-hidden="true" />
            <div>
              <div className="k">Duración estimada</div>
              <div className="v">{minutes(summary.duration)}</div>
            </div>
          </li>
          <li>
            <Wallet size={20} aria-hidden="true" />
            <div>
              <div className="k">Total estimado</div>
              <div className="v" style={{ fontSize: 18 }}>
                {money(summary.total)}
              </div>
              <div className="small muted">Precio final según evaluación del cabello.</div>
            </div>
          </li>
        </ul>
        <div className="note-box">
          A nombre de <strong>{customer.name}</strong> · {phone}
          {customer.email ? ` · ${customer.email}` : ''}. Recuerda llegar 10 minutos antes.
        </div>
      </div>
      <BottomBar label="Confirmar reserva" onPrimary={confirm} busy={sending} />
    </>
  );
}
