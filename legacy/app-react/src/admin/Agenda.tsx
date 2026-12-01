import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, Phone } from 'lucide-react';
import { cancelBooking, getBusy, listBookings, loadSettings, moveBooking, SlotTakenError } from '../lib/api';
import { freeSlots } from '../lib/availability';
import { addDays, salonToUtc, startOfWeek, todaySalon, utcToSalon } from '../lib/time';
import { hhmm, longDate, minutes, money } from '../lib/format';
import type { Booking, Settings, WorkingHours } from '../lib/types';

type View = 'dia' | 'semana';

const iso = (date: string, min = 0) => new Date(salonToUtc(date, min)).toISOString();

export function Agenda() {
  const [view, setView] = useState<View>('dia');
  const [anchor, setAnchor] = useState(todaySalon());
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState('');
  const [showCancelled, setShowCancelled] = useState(false);
  const [cfg, setCfg] = useState<{ settings: Settings; hours: WorkingHours[] } | null>(null);

  const from = view === 'dia' ? anchor : startOfWeek(anchor);
  const days = view === 'dia' ? [anchor] : Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const to = addDays(days[days.length - 1], 1);

  const load = useCallback(() => {
    setError('');
    listBookings(iso(from), iso(to))
      .then(setBookings)
      .catch((e) => setError(e.message ?? 'Error al cargar la agenda'));
  }, [from, to]);

  useEffect(load, [load]);
  useEffect(() => {
    loadSettings().then(setCfg);
  }, []);

  const step = view === 'dia' ? 1 : 7;
  const visible = (bookings ?? []).filter((b) => showCancelled || b.status !== 'cancelled');

  return (
    <section>
      <div className="toolbar" style={{ marginBottom: 12 }}>
        <button className={`pill${view === 'dia' ? ' active' : ''}`} onClick={() => setView('dia')}>
          Día
        </button>
        <button className={`pill${view === 'semana' ? ' active' : ''}`} onClick={() => setView('semana')}>
          Semana
        </button>
        <button className="icon-btn" onClick={() => setAnchor(addDays(anchor, -step))} aria-label="Anterior">
          <ChevronLeft size={18} />
        </button>
        <input className="input" style={{ width: 170, minHeight: 44 }} type="date" value={anchor} onChange={(e) => e.target.value && setAnchor(e.target.value)} aria-label="Fecha" />
        <button className="icon-btn" onClick={() => setAnchor(addDays(anchor, step))} aria-label="Siguiente">
          <ChevronRight size={18} />
        </button>
        <button className="btn outline small" onClick={() => setAnchor(todaySalon())}>
          Hoy
        </button>
        <label className="small" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input type="checkbox" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} /> Ver canceladas
        </label>
      </div>

      {error && <p className="err">{error}</p>}
      {!bookings && !error && <p className="muted">Cargando…</p>}

      {bookings &&
        days.map((d) => {
          const list = visible.filter((b) => utcToSalon(Date.parse(b.start_at)).date === d);
          const active = list.filter((b) => b.status !== 'cancelled');
          return (
            <div key={d} className="agenda-day">
              <h3>
                {longDate(d)} <span className="muted small">· {active.length} {active.length === 1 ? 'cita' : 'citas'} · {money(active.reduce((a, b) => a + b.total_price, 0))}</span>
              </h3>
              {list.length === 0 && <p className="muted small">Sin citas.</p>}
              {list.map((b) => (
                <Appointment key={b.id} b={b} cfg={cfg} onChange={load} />
              ))}
            </div>
          );
        })}
    </section>
  );
}

function Appointment({ b, cfg, onChange }: { b: Booking; cfg: { settings: Settings; hours: WorkingHours[] } | null; onChange: () => void }) {
  const [moving, setMoving] = useState(false);
  const s = utcToSalon(Date.parse(b.start_at));
  const e = utcToSalon(Date.parse(b.end_at));
  const phoneDigits = b.customer_phone.replace(/\D/g, '');

  return (
    <div className={`card appt${b.status === 'cancelled' ? ' cancelled' : ''}`}>
      <div className="time">
        {hhmm(s.min)}
        <div className="small muted">{hhmm(e.min)}</div>
      </div>
      <div>
        <strong>{b.customer_name}</strong>
        {b.status === 'cancelled' && <span className="badge" style={{ marginLeft: 8 }}>Cancelada</span>}
        <div className="small">
          {b.services.map((l) => `${l.name}${l.variant ? ` (${l.variant})` : ''}`).join(' · ')}
        </div>
        <div className="small muted">
          {b.size ? `Talla ${b.size} · ` : ''}
          {minutes(b.duration_minutes)} · {money(b.total_price)}
        </div>
        {b.notes && <div className="small">📝 {b.notes}</div>}
        <div className="small" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 4 }}>
          <a href={`tel:${b.customer_phone}`} style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
            <Phone size={14} /> {b.customer_phone}
          </a>
          <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
            <MessageCircle size={14} /> WhatsApp
          </a>
          {b.customer_email && <a href={`mailto:${b.customer_email}`}>{b.customer_email}</a>}
        </div>
        {b.status !== 'cancelled' && (
          <div className="appt-actions">
            <button className="btn outline small" onClick={() => setMoving(!moving)}>
              {moving ? 'Cerrar' : 'Mover'}
            </button>
            <button
              className="btn danger small"
              onClick={async () => {
                if (!confirm(`¿Cancelar la cita de ${b.customer_name} (${longDate(s.date)} ${hhmm(s.min)})?`)) return;
                try {
                  await cancelBooking(b.id);
                  onChange();
                } catch (err) {
                  alert('No se pudo cancelar: ' + (err as Error).message);
                }
              }}
            >
              Cancelar cita
            </button>
          </div>
        )}
        {moving && cfg && <MoveForm b={b} cfg={cfg} onDone={() => { setMoving(false); onChange(); }} />}
      </div>
    </div>
  );
}

function MoveForm({ b, cfg, onDone }: { b: Booking; cfg: { settings: Settings; hours: WorkingHours[] }; onDone: () => void }) {
  const [date, setDate] = useState(utcToSalon(Date.parse(b.start_at)).date);
  const [slots, setSlots] = useState<number[] | null>(null);

  useEffect(() => {
    setSlots(null);
    getBusy(iso(date), iso(addDays(date, 1))).then((busy) =>
      setSlots(
        freeSlots({
          date,
          duration: b.duration_minutes,
          hours: cfg.hours,
          busy,
          settings: { ...cfg.settings, minLeadMinutes: 0 },
          ignore: { start: b.start_at, end: b.end_at },
        }),
      ),
    );
  }, [date, b, cfg]);

  const move = async (min: number) => {
    try {
      await moveBooking(b.id, iso(date, min), iso(date, min + b.duration_minutes));
      onDone();
    } catch (err) {
      alert(err instanceof SlotTakenError ? 'Esa hora ya está ocupada.' : 'No se pudo mover: ' + (err as Error).message);
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <label className="small" htmlFor={`mv-${b.id}`}>
        Nueva fecha
      </label>
      <input id={`mv-${b.id}`} className="input" type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} style={{ maxWidth: 200, display: 'block', marginBottom: 8 }} />
      {!slots ? (
        <p className="small muted">Buscando horas…</p>
      ) : slots.length === 0 ? (
        <p className="small muted">No hay horas libres ese día para {minutes(b.duration_minutes)}.</p>
      ) : (
        <div className="chips">
          {slots.map((m) => (
            <button key={m} className="chip" onClick={() => move(m)}>
              {hhmm(m)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
