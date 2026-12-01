// Genera supabase/seed.sql a partir de public/data/services.json.
// Uso: npm run seed   (y luego pegar seed.sql en el SQL Editor de Supabase)
import { readFileSync, writeFileSync } from 'node:fs';

const { categories } = JSON.parse(readFileSync('public/data/services.json', 'utf8'));

const q = (v) => (v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => (v == null ? 'null' : `${q(JSON.stringify(v))}::jsonb`);
const n = (v) => (v == null ? 'null' : Number(v));

const rows = categories.flatMap((c, ci) =>
  c.services.map(
    (s, si) =>
      `(${[q(s.id), q(c.id), q(c.name), q(c.note), c.promo ? 'true' : 'false', ci, si, q(s.name), q(s.priceType), n(s.price), n(s.duration), j(s.prices), j(s.durations), j(s.variants), q(s.note), s.active === false ? 'false' : 'true'].join(', ')})`,
  ),
);

const sql = `-- Generado por scripts/gen-seed.mjs desde public/data/services.json
insert into public.services (id, category_id, category_name, category_note, category_promo, category_sort, sort, name, price_type, price, duration, prices, durations, variants, note, active) values
${rows.join(',\n')}
on conflict (id) do update set
  category_id = excluded.category_id, category_name = excluded.category_name, category_note = excluded.category_note,
  category_promo = excluded.category_promo, category_sort = excluded.category_sort, sort = excluded.sort,
  name = excluded.name, price_type = excluded.price_type, price = excluded.price, duration = excluded.duration,
  prices = excluded.prices, durations = excluded.durations, variants = excluded.variants, note = excluded.note,
  active = excluded.active;
`;

writeFileSync('supabase/seed.sql', sql);
console.log(`supabase/seed.sql: ${rows.length} servicios`);
