import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { loadCatalog, saveCatalog } from '../lib/api';
import { SIZE_ORDER } from '../lib/pricing';
import { money } from '../lib/format';
import type { Category, PriceType, Service } from '../lib/types';

const TYPE_LABEL: Record<PriceType, string> = {
  fixed: 'Precio fijo',
  from: 'Desde',
  size: 'Por talla',
  quote: 'A cotizar',
};

const num = (v: string) => (v === '' ? 0 : Math.max(0, Math.round(Number(v)) || 0));

export function ServicesEditor() {
  const [cats, setCats] = useState<Category[] | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    loadCatalog().then((c) => setCats(c.categories));
  }, []);

  if (!cats) return <p className="muted">Cargando…</p>;

  const update = (ci: number, fn: (c: Category) => Category) => {
    setCats(cats.map((c, i) => (i === ci ? fn(c) : c)));
    setDirty(true);
    setMsg('');
  };
  const updateSvc = (ci: number, si: number, patch: Partial<Service>) =>
    update(ci, (c) => ({ ...c, services: c.services.map((s, i) => (i === si ? { ...s, ...patch } : s)) }));

  const save = async () => {
    try {
      await saveCatalog(cats);
      setDirty(false);
      setMsg('Cambios guardados ✓');
    } catch (e) {
      setMsg('Error al guardar: ' + (e as Error).message);
    }
  };

  return (
    <section>
      <div className="toolbar" style={{ position: 'sticky', top: 0, background: '#fafafa', padding: '8px 0', zIndex: 5 }}>
        <button className="btn" onClick={save} disabled={!dirty}>
          Guardar cambios
        </button>
        <span className="small" role="status">
          {msg || (dirty ? 'Tienes cambios sin guardar' : '')}
        </span>
      </div>
      <p className="small muted">Precios en CLP sin puntos. Duraciones en minutos. Tallas en orden {SIZE_ORDER.join(' · ')}.</p>

      {cats.map((c, ci) => (
        <div key={c.id} className="card">
          <div className="grid-form" style={{ gridTemplateColumns: '2fr 3fr auto' }}>
            <label>
              Categoría
              <input className="input" value={c.name} onChange={(e) => update(ci, (x) => ({ ...x, name: e.target.value }))} />
            </label>
            <label>
              Nota de la categoría
              <input className="input" value={c.note ?? ''} onChange={(e) => update(ci, (x) => ({ ...x, note: e.target.value || undefined }))} />
            </label>
            <label style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18 }}>
              <input type="checkbox" checked={!!c.promo} onChange={(e) => update(ci, (x) => ({ ...x, promo: e.target.checked }))} /> Aplica promo
            </label>
          </div>

          {c.services.map((s, si) => (
            <details key={s.id} className="svc-edit" style={{ borderTop: '1px solid var(--line)', marginTop: 10 }}>
              <summary>
                <span>
                  {s.name || '(sin nombre)'} {s.active === false && <span className="badge">Oculto</span>}
                </span>
                <span className="small muted">
                  {TYPE_LABEL[s.priceType]}
                  {s.price ? ` · ${money(s.price)}` : ''}
                </span>
              </summary>
              <div className="grid-form" style={{ margin: '8px 0' }}>
                <label style={{ gridColumn: 'span 2' }}>
                  Nombre
                  <input className="input" value={s.name} onChange={(e) => updateSvc(ci, si, { name: e.target.value })} />
                </label>
                <label>
                  Tipo de precio
                  <select
                    className="input"
                    value={s.priceType}
                    onChange={(e) => {
                      const priceType = e.target.value as PriceType;
                      const patch: Partial<Service> = { priceType };
                      if (priceType === 'size' && !s.prices && !s.variants) {
                        patch.prices = SIZE_ORDER.map(() => s.price ?? 0);
                        patch.durations = SIZE_ORDER.map(() => s.duration ?? 60);
                      }
                      if ((priceType === 'fixed' || priceType === 'from') && s.price == null) {
                        patch.price = s.prices?.[0] ?? 0;
                        patch.duration = s.durations?.[0] ?? 60;
                      }
                      updateSvc(ci, si, patch);
                    }}
                  >
                    {Object.entries(TYPE_LABEL).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18 }}>
                  <input type="checkbox" checked={s.active !== false} onChange={(e) => updateSvc(ci, si, { active: e.target.checked })} /> Visible
                </label>
                <label style={{ gridColumn: '1 / -1' }}>
                  Nota
                  <input className="input" value={s.note ?? ''} onChange={(e) => updateSvc(ci, si, { note: e.target.value || undefined })} />
                </label>
              </div>

              {(s.priceType === 'fixed' || s.priceType === 'from') && (
                <div className="grid-form">
                  <label>
                    Precio
                    <input className="input" inputMode="numeric" value={s.price ?? 0} onChange={(e) => updateSvc(ci, si, { price: num(e.target.value) })} />
                  </label>
                  <label>
                    Duración (min)
                    <input className="input" inputMode="numeric" value={s.duration ?? 0} onChange={(e) => updateSvc(ci, si, { duration: num(e.target.value) })} />
                  </label>
                </div>
              )}

              {s.priceType === 'size' && (
                <>
                  {s.variants ? (
                    s.variants.map((v, vi) => (
                      <div key={v.id} style={{ marginBottom: 8 }}>
                        <label className="small muted">
                          Marca{' '}
                          <input
                            className="input"
                            style={{ maxWidth: 220, minHeight: 40 }}
                            value={v.label}
                            onChange={(e) =>
                              updateSvc(ci, si, { variants: s.variants!.map((x, i) => (i === vi ? { ...x, label: e.target.value } : x)) })
                            }
                          />
                        </label>
                        <SizeRow
                          label="Precio"
                          values={v.prices}
                          onChange={(prices) => updateSvc(ci, si, { variants: s.variants!.map((x, i) => (i === vi ? { ...x, prices } : x)) })}
                        />
                      </div>
                    ))
                  ) : (
                    <SizeRow label="Precio" values={s.prices ?? []} onChange={(prices) => updateSvc(ci, si, { prices })} />
                  )}
                  <SizeRow label="Min" values={s.durations ?? []} onChange={(durations) => updateSvc(ci, si, { durations })} />
                </>
              )}

              <button
                className="link-btn small"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  if (confirm(`¿Eliminar "${s.name}"? (Puedes ocultarlo en vez de eliminarlo)`))
                    update(ci, (x) => ({ ...x, services: x.services.filter((_, i) => i !== si) }));
                }}
              >
                <Trash2 size={14} /> Eliminar servicio
              </button>
            </details>
          ))}

          <button
            className="link-btn small"
            onClick={() =>
              update(ci, (x) => ({
                ...x,
                services: [...x.services, { id: `${x.id}-${Date.now().toString(36)}`, name: 'Nuevo servicio', priceType: 'fixed', price: 0, duration: 30 }],
              }))
            }
          >
            <Plus size={14} /> Agregar servicio
          </button>
        </div>
      ))}
    </section>
  );
}

function SizeRow({ label, values, onChange }: { label: string; values: number[]; onChange: (v: number[]) => void }) {
  return (
    <div className="grid-form" style={{ gridTemplateColumns: 'repeat(6, minmax(70px, 1fr))', marginBottom: 6 }}>
      {SIZE_ORDER.map((sz, i) => (
        <label key={sz}>
          {label} {sz}
          <input
            className="input"
            inputMode="numeric"
            value={values[i] ?? 0}
            onChange={(e) => onChange(SIZE_ORDER.map((_, j) => (j === i ? num(e.target.value) : values[j] ?? 0)))}
          />
        </label>
      ))}
    </div>
  );
}
