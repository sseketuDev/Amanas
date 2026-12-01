import { CalendarPlus, Check, MessageCircle } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { bookingText, googleCalendarUrl, whatsappUrl } from '../lib/links';
import { capitalize, hhmm, longDate, minutes, money } from '../lib/format';

export function Success() {
  const { confirmed } = useStore();
  if (!confirmed) return <Navigate to="/servicios" replace />;

  return (
    <main>
      <div className="success">
        <div className="ok">
          <Check size={36} />
        </div>
        <h1 className="page-title" style={{ margin: '0 0 6px' }}>
          ¡Reserva confirmada!
        </h1>
        <p className="muted" style={{ margin: 0 }}>
          {capitalize(longDate(confirmed.date))}, {hhmm(confirmed.startMin)} hrs
        </p>
        <p className="muted" style={{ margin: '2px 0 0' }}>
          Con Yunior Amanas · {minutes(confirmed.duration)} · {money(confirmed.total)} estimado
        </p>
      </div>
      <div className="section stack">
        <a className="btn green block" href={whatsappUrl(bookingText(confirmed))} target="_blank" rel="noopener">
          <MessageCircle size={18} /> Enviar por WhatsApp
        </a>
        <p className="small muted" style={{ margin: '-4px 0 4px', textAlign: 'center' }}>
          Envía el resumen al salón para dejar tu reserva avisada.
        </p>
        <a className="btn outline block" href={googleCalendarUrl(confirmed)} target="_blank" rel="noopener">
          <CalendarPlus size={18} /> Agregar a Google Calendar
        </a>
        <Link className="link-btn" to="/servicios" style={{ justifyContent: 'center' }}>
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
