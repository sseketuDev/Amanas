import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../../lib/store';
import { ServiceCard } from '../../components/ServiceCard';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function SearchTab({ onNeedSize }: { onNeedSize: () => void }) {
  const { catalog } = useStore();
  const [q, setQ] = useState('');

  const results = useMemo(() => {
    if (!catalog) return [];
    const nq = norm(q.trim());
    return catalog.categories.flatMap((c) =>
      c.services
        .filter((s) => s.active !== false)
        .filter((s) => !nq || norm(`${s.name} ${c.name}`).includes(nq))
        .map((s) => ({ s, c })),
    );
  }, [catalog, q]);

  return (
    <div className="section">
      <div className="search-box">
        <Search size={18} aria-hidden="true" />
        <label htmlFor="q" className="sr-only">
          Buscar servicio
        </label>
        <input
          id="q"
          className="input"
          type="search"
          placeholder="Ej: balayage, alisado, corte…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
          autoComplete="off"
        />
      </div>
      <p className="small muted" aria-live="polite" style={{ margin: '10px 0' }}>
        {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
      </p>
      <div className="acc-body">
        {results.map(({ s, c }) => (
          <ServiceCard key={s.id} service={s} category={c} onNeedSize={onNeedSize} />
        ))}
      </div>
    </div>
  );
}
