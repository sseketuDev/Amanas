// Todas las horas del salón se manejan en hora de Chile continental,
// independiente de la zona horaria del navegador del cliente.
export const SALON_TZ = 'America/Santiago';

const fmt = new Intl.DateTimeFormat('en-US', {
  timeZone: SALON_TZ,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

function zonedParts(ms: number) {
  const p: Record<string, number> = {};
  for (const { type, value } of fmt.formatToParts(new Date(ms))) {
    if (type !== 'literal') p[type] = Number(value);
  }
  return p as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

function offsetMinutes(ms: number): number {
  const p = zonedParts(ms);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - ms) / 60000);
}

/** "2026-12-02" + 570 min (09:30 hora Chile) -> timestamp UTC en ms */
export function salonToUtc(dateStr: string, min: number): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, d, 0, min);
  let result = guess - offsetMinutes(guess) * 60000;
  const off2 = offsetMinutes(result);
  result = guess - off2 * 60000;
  return result;
}

/** timestamp -> { date: "2026-12-02", min: 570 } en hora Chile */
export function utcToSalon(ms: number): { date: string; min: number } {
  const p = zonedParts(ms);
  return { date: ymd(p.year, p.month, p.day), min: p.hour * 60 + p.minute };
}

function ymd(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function todaySalon(): string {
  return utcToSalon(Date.now()).date;
}

export function addDays(dateStr: string, n: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

export function weekdayOf(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** lunes de la semana de dateStr */
export function startOfWeek(dateStr: string): string {
  const wd = weekdayOf(dateStr);
  return addDays(dateStr, -((wd + 6) % 7));
}
