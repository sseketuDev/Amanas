import { parseHHMM } from './format';
import { addDays, salonToUtc, todaySalon, weekdayOf } from './time';
import type { BusyInterval, Settings, WorkingHours } from './types';

/** Tramos de atención del día (sin almuerzo), en minutos desde medianoche. */
export function openIntervals(wh: WorkingHours | undefined): [number, number][] {
  if (!wh || !wh.open) return [];
  const start = parseHHMM(wh.start);
  const end = parseHHMM(wh.end);
  if (wh.lunchStart && wh.lunchEnd) {
    const ls = parseHHMM(wh.lunchStart);
    const le = parseHHMM(wh.lunchEnd);
    if (ls > start && le < end && le > ls) return [[start, ls], [le, end]];
  }
  return end > start ? [[start, end]] : [];
}

interface SlotArgs {
  date: string;
  duration: number;
  hours: WorkingHours[];
  busy: BusyInterval[];
  settings: Settings;
  now?: number;
  /** id de reserva a ignorar (al mover una cita en el admin) */
  ignore?: { start: string; end: string };
}

/**
 * Horas de inicio disponibles (minutos desde medianoche, hora Chile).
 * Una hora está libre solo si la duración total completa cabe dentro de un
 * tramo de atención y no se cruza con ninguna otra reserva.
 */
export function freeSlots({ date, duration, hours, busy, settings, now = Date.now(), ignore }: SlotArgs): number[] {
  const step = settings.slotMinutes || 15;
  const wh = hours.find((h) => h.weekday === weekdayOf(date));
  const earliest = now + settings.minLeadMinutes * 60000;
  const busyMs = busy
    .filter((b) => !(ignore && b.start === ignore.start && b.end === ignore.end))
    .map((b) => [Date.parse(b.start), Date.parse(b.end)] as const);

  const out: number[] = [];
  for (const [from, to] of openIntervals(wh)) {
    for (let t = from; t + duration <= to; t += step) {
      const s = salonToUtc(date, t);
      const e = salonToUtc(date, t + duration);
      if (s < earliest) continue;
      if (busyMs.some(([bs, be]) => s < be && e > bs)) continue;
      out.push(t);
    }
  }
  return out;
}

/** Próxima fecha (desde `after`, sin incluirla) con al menos una hora libre. */
export function nextFreeDate(args: Omit<SlotArgs, 'date'> & { after: string }): string | null {
  const last = addDays(todaySalon(), args.settings.bookingWindowDays);
  for (let d = addDays(args.after, 1); d <= last; d = addDays(d, 1)) {
    if (freeSlots({ ...args, date: d }).length) return d;
  }
  return null;
}
