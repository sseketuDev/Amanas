import { useEffect, useState } from 'react';
import { loadSettings, saveHours, saveSettings } from '../lib/api';
import { parseHHMM } from '../lib/format';
import type { Settings, WorkingHours } from '../lib/types';

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
// Mostrar de lunes a domingo
const ORDER = [1, 2, 3, 4, 5, 6, 0];

const on15 = (t: string | null) => !t || parseHHMM(t) % 15 === 0;

export function HoursEditor() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [hours, setHours] = useState<WorkingHours[]>([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    loadSettings().then((r) => {
      setSettings(r.settings);
      setHours(ORDER.map((d) => r.hours.find((h) => h.weekday === d) ?? { weekday: d, open: false, start: '10:00', end: '19:00', lunchStart: null, lunchEnd: null }));
    });
  }, []);

  if (!settings) return <p className="muted">Cargando…</p>;

  const setDay = (wd: number, patch: Partial<WorkingHours>) => {
    setHours(hours.map((h) => (h.weekday === wd ? { ...h, ...patch } : h)));
    setMsg('');
  };
  const setS = (patch: Partial<Settings>) => {
    setSettings({ ...settings, ...patch });
    setMsg('');
  };

  const save = async () => {
    const bad = hours.find(
      (h) =>
        h.open &&
        (parseHHMM(h.end) <= parseHHMM(h.start) ||
          ![h.start, h.end, h.lunchStart, h.lunchEnd].every(on15) ||
          (!!h.lunchStart !== !!h.lunchEnd)),
    );
    if (bad) {
      setMsg(`Revisa el ${DAYS[bad.weekday]}: horas en intervalos de 15 minutos, fin después del inicio y almuerzo con inicio y fin.`);
      return;
    }
    try {
      await Promise.all([saveHours(hours), saveSettings(settings)]);
      setMsg('Cambios guardados ✓');
    } catch (e) {
      setMsg('Error al guardar: ' + (e as Error).message);
    }
  };

  return (
    <section>
      <div className="card">
        <h2 className="section-title">Promoción</h2>
        <label className="check" style={{ marginBottom: 10 }}>
          <input type="checkbox" checked={settings.promoActive} onChange={(e) => setS({ promoActive: e.target.checked })} />
          <span>Mostrar banner y aplicar descuento a las categorías marcadas con “Aplica promo”</span>
        </label>
        <div className="grid-form" style={{ gridTemplateColumns: '3fr 1fr' }}>
          <label>
            Texto del banner
            <input className="input" value={settings.promoText} onChange={(e) => setS({ promoText: e.target.value })} />
          </label>
          <label>
            % descuento
            <input className="input" inputMode="numeric" value={settings.promoPercent} onChange={(e) => setS({ promoPercent: Math.min(90, Math.max(0, Number(e.target.value) || 0)) })} />
          </label>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">Horario de atención</h2>
        <p className="small muted">Intervalos de 15 minutos. Una hora se ofrece solo si la cita completa cabe antes del almuerzo o del cierre.</p>
        {hours.map((h) => (
          <div className="hours-row" key={h.weekday}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
              <input type="checkbox" checked={h.open} onChange={(e) => setDay(h.weekday, { open: e.target.checked })} />
              <strong>{DAYS[h.weekday]}</strong>
            </label>
            <TimeField label="Abre" value={h.start} disabled={!h.open} onChange={(v) => setDay(h.weekday, { start: v ?? h.start })} />
            <TimeField label="Cierra" value={h.end} disabled={!h.open} onChange={(v) => setDay(h.weekday, { end: v ?? h.end })} />
            <TimeField label="Almuerzo desde" value={h.lunchStart} disabled={!h.open} onChange={(v) => setDay(h.weekday, { lunchStart: v })} />
            <TimeField label="Almuerzo hasta" value={h.lunchEnd} disabled={!h.open} onChange={(v) => setDay(h.weekday, { lunchEnd: v })} />
          </div>
        ))}
        <div className="grid-form" style={{ marginTop: 12, gridTemplateColumns: '2fr 1fr 1fr' }}>
          <label>
            Texto de horario (pestaña Información)
            <input className="input" value={settings.hoursText} onChange={(e) => setS({ hoursText: e.target.value })} />
          </label>
          <label>
            Anticipación mínima (min)
            <input className="input" inputMode="numeric" value={settings.minLeadMinutes} onChange={(e) => setS({ minLeadMinutes: Math.max(0, Number(e.target.value) || 0) })} />
          </label>
          <label>
            Días para reservar
            <input className="input" inputMode="numeric" value={settings.bookingWindowDays} onChange={(e) => setS({ bookingWindowDays: Math.min(365, Math.max(1, Number(e.target.value) || 1)) })} />
          </label>
        </div>
      </div>

      <div className="toolbar">
        <button className="btn" onClick={save}>
          Guardar
        </button>
        <span className="small" role="status">
          {msg}
        </span>
      </div>
    </section>
  );
}

function TimeField({ label, value, disabled, onChange }: { label: string; value: string | null; disabled: boolean; onChange: (v: string | null) => void }) {
  return (
    <label className="small muted" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label}
      <input className="input" type="time" step={900} value={value ?? ''} disabled={disabled} onChange={(e) => onChange(e.target.value || null)} style={{ minHeight: 44 }} />
    </label>
  );
}
