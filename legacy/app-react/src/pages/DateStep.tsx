import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, MessageCircle, Plus } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { getBusy } from '../lib/api';
import { freeSlots, nextFreeDate, openIntervals } from '../lib/availability';
import { whatsappUrl } from '../lib/links';
import { addDays, salonToUtc, todaySalon } from '../lib/time';
import { dayNum, hhmm, longDate, minutes, money, monthShort, monthTitle, weekdayShort } from '../lib/format';
import type { BusyInterval } from '../lib/types';
import { StepHeader, WithYunior } from '../components/StepHeader';
import { BottomBar } from '../components/BottomBar';
import { LineItems } from '../components/LineItems';

export function DateStep() {
  const { summary, settings, hours, slot, setSlot, showToast, size } = useStore();
  const navigate = useNavigate();
  const today = todaySalon();
  const [busy, setBusy] = useState<BusyInterval[] | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [weekStart, setWeekStart] = useState(() => (slot ? clampWeek(slot.date, today) : today));
  const [date, setDate] = useState<string | null>(slot?.date ?? null);
  const [openSummary, setOpenSummary] = useState(false);

  const lastDay = settings ? addDays(today, settings.bookingWindowDays) : today;
  const duration = summary?.duration ?? 0;

  useEffect(() => {
    if (!settings) return;
    let alive = true;
    getBusy(new Date(salonToUtc(today, 0)).toISOString(), new Date(salonToUtc(addDays(today, settings.bookingWindowDays + 1), 0)).toISOString())
      .then((b) => alive && setBusy(b))
      .catch((e) => {
        console.error(e);
        if (alive) setLoadErr(true);
      });
    return () => {
      alive = false;
    };
  }, [settings, today]);

  const slotsFor = useMemo(() => {
    const cache = new Map<string, number[]>();
    return (d: string) => {
      if (!busy || !settings) return [];
      if (!cache.has(d)) cache.set(d, freeSlots({ date: d, duration, hours, busy, settings }));
      return cache.get(d)!;
    };
  }, [busy, settings, hours, duration]);

  // Al cargar, seleccionar automáticamente el primer día con horas.
  useEffect(() => {
    if (!busy || !settings || date) return;
    const first = slotsFor(today).length
      ? today
      : nextFreeDate({ after: today, duration, hours, busy, settings });
    const d = first ?? today;
    setDate(d);
    setWeekStart(clampWeek(d, today));
  }, [busy, settings, date, slotsFor, today, duration, hours]);

  if (!summary || !settings) return null;
  if (summary.lines.length === 0 || summary.missingSize) return <Navigate to="/servicios" replace />;

  const longest = Math.max(0, ...hours.flatMap((h) => openIntervals(h).map(([a, b]) => b - a)));
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const slots = date ? slotsFor(date) : [];
  const next = date && busy && !slots.length ? nextFreeDate({ after: date, duration, hours, busy, settings }) : null;

  const pickDate = (d: string) => {
    setDate(d);
    if (slot?.date !== d) setSlot(null);
  };

  const goNext = (d: string) => {
    pickDate(d);
    setWeekStart(clampWeek(d, today));
  };

  const groups = [
    { label: 'Mañana', items: slots.filter((m) => m < 12 * 60) },
    { label: 'Tarde', items: slots.filter((m) => m >= 12 * 60) },
  ].filter((g) => g.items.length);

  return (
    <>
      <StepHeader step={1} back="/servicios" />
      <h1 className="page-title">Selecciona fecha y hora</h1>
      <WithYunior />

      <div className="month-row">
        <h2 aria-live="polite">{monthTitle(date ?? weekStart)}</h2>
        <div className="arrows">
          <button className="icon-btn" onClick={() => setWeekStart(addDays(weekStart, -7) < today ? today : addDays(weekStart, -7))} disabled={weekStart <= today} aria-label="Semana anterior">
            <ChevronLeft size={20} />
          </button>
          <button className="icon-btn" onClick={() => setWeekStart(addDays(weekStart, 7))} disabled={addDays(weekStart, 7) > lastDay} aria-label="Semana siguiente">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="days" role="group" aria-label="Días">
        {days.map((d) => {
          const out = d > lastDay;
          const none = busy ? slotsFor(d).length === 0 : false;
          return (
            <button
              key={d}
              className={`day${none ? ' closed' : ''}`}
              aria-pressed={date === d}
              disabled={out}
              onClick={() => pickDate(d)}
              aria-label={`${longDate(d)}${none ? ', sin horarios' : ''}`}
            >
              <span className="wd">{weekdayShort(d)}</span>
              <span className="num">{dayNum(d)}</span>
              <span className="mo">{monthShort(d)}</span>
            </button>
          );
        })}
      </div>

      <section className="section" aria-live="polite">
        {loadErr ? (
          <div className="no-slots">No pudimos cargar la disponibilidad. Revisa tu conexión e intenta de nuevo.</div>
        ) : duration > longest ? (
          <div className="no-slots">
            <p style={{ margin: '0 0 10px' }}>
              Tu selección dura {minutes(duration)} y no cabe en un solo bloque de atención. Escríbenos y coordinamos tu hora.
            </p>
            <a className="btn green small" href={whatsappUrl(`Hola Amanas 👑 Quiero agendar: ${summary.lines.map((l) => l.name).join(', ')} (talla ${size ?? '-'}).`)} target="_blank" rel="noopener">
              <MessageCircle size={18} /> Coordinar por WhatsApp
            </a>
          </div>
        ) : !busy || !date ? (
          <p className="muted">Cargando horarios…</p>
        ) : slots.length === 0 ? (
          <div className="no-slots">
            <p style={{ margin: '0 0 8px' }}>No hay horarios disponibles para el {longDate(date)}.</p>
            {next ? (
              <button className="btn outline small" onClick={() => goNext(next)}>
                Próxima fecha libre: {longDate(next)}
              </button>
            ) : (
              <p className="small muted" style={{ margin: 0 }}>
                No encontramos horas libres próximamente. Escríbenos por WhatsApp.
              </p>
            )}
          </div>
        ) : (
          <>
            <p className="small muted" style={{ marginTop: 0 }}>
              Horas para {longDate(date)} · tu cita dura {minutes(duration)}
            </p>
            {groups.map((g) => (
              <div className="slot-group" key={g.label}>
                <h3>{g.label}</h3>
                <div className="chips">
                  {g.items.map((m) => (
                    <button
                      key={m}
                      className="chip"
                      aria-pressed={slot?.date === date && slot.min === m}
                      onClick={() => setSlot({ date, min: m })}
                    >
                      {hhmm(m)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </section>

      <div className="section" style={{ paddingTop: 0 }}>
        <div className="collapsible">
          <button aria-expanded={openSummary} onClick={() => setOpenSummary(!openSummary)}>
            <span>
              {summary.lines.length} {summary.lines.length === 1 ? 'servicio seleccionado' : 'servicios seleccionados'} ({minutes(summary.duration)} – {money(summary.total)})
            </span>
            <ChevronDown size={20} aria-hidden="true" />
          </button>
          {openSummary && (
            <div className="inner">
              <LineItems />
            </div>
          )}
        </div>
        <button className="btn outline block" style={{ marginTop: 12 }} onClick={() => navigate('/servicios')}>
          <Plus size={18} /> Agregar más servicios
        </button>
      </div>

      <BottomBar
        onPrimary={() => {
          if (!slot) {
            showToast('Elige una hora para continuar.');
            return;
          }
          navigate('/datos');
        }}
      />
    </>
  );
}

/** La semana visible parte hoy y avanza de 7 en 7. */
function clampWeek(d: string, today: string): string {
  let w = today;
  while (addDays(w, 7) <= d) w = addDays(w, 7);
  return w;
}
