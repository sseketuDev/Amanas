const clp = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });

/** $35.000 */
export function money(n: number): string {
  return '$' + clp.format(Math.round(n));
}

/** 45 min · 1 h · 2 h 30 min */
export function minutes(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

export function minutesRange(a: number, b: number): string {
  if (a === b) return minutes(a);
  if (a % 60 === 0 && b % 60 === 0) return `${a / 60} a ${b / 60} h`;
  return `${minutes(a)} a ${minutes(b)}`;
}

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

function parts(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { y, m, d, wd };
}

export const weekdayShort = (s: string) => WEEKDAYS_SHORT[parts(s).wd];
export const monthShort = (s: string) => MONTHS_SHORT[parts(s).m - 1];
export const dayNum = (s: string) => parts(s).d;

/** "Diciembre 2026" */
export function monthTitle(s: string): string {
  const { y, m } = parts(s);
  const name = MONTHS[m - 1];
  return name[0].toUpperCase() + name.slice(1) + ' ' + y;
}

/** "martes 2 de diciembre" */
export function longDate(s: string): string {
  const { m, d, wd } = parts(s);
  return `${WEEKDAYS[wd]} ${d} de ${MONTHS[m - 1]}`;
}

/** 570 -> "09:30" */
export function hhmm(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

export function parseHHMM(s: string): number {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
