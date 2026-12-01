import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Booking, BusyInterval, Catalog, Category, NewBooking, Service, Settings, WorkingHours } from './types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null = url && anon ? createClient(url, anon) : null;
/** Sin Supabase la app funciona igual, guardando las reservas solo en este navegador. */
export const DEMO = !supabase;

const BASE = import.meta.env.BASE_URL;

// ---------- Configuración y catálogo ----------

interface ConfigFile extends Settings {
  workingHours: WorkingHours[];
}

let configCache: Promise<ConfigFile> | null = null;
function configFile(): Promise<ConfigFile> {
  return (configCache ??= fetch(`${BASE}data/config.json`).then((r) => r.json()));
}

async function catalogFile(): Promise<Catalog> {
  const r = await fetch(`${BASE}data/services.json`);
  return r.json();
}

interface ServiceRow {
  id: string;
  category_id: string;
  category_name: string;
  category_note: string | null;
  category_promo: boolean;
  category_sort: number;
  sort: number;
  name: string;
  price_type: Service['priceType'];
  price: number | null;
  duration: number | null;
  prices: number[] | null;
  durations: number[] | null;
  variants: Service['variants'] | null;
  note: string | null;
  active: boolean;
}

function rowsToCategories(rows: ServiceRow[]): Category[] {
  const sorted = [...rows].sort((a, b) => a.category_sort - b.category_sort || a.sort - b.sort);
  const cats: Category[] = [];
  for (const r of sorted) {
    let c = cats.find((x) => x.id === r.category_id);
    if (!c) {
      c = { id: r.category_id, name: r.category_name, note: r.category_note ?? undefined, promo: r.category_promo, services: [] };
      cats.push(c);
    }
    c.services.push({
      id: r.id,
      name: r.name,
      priceType: r.price_type,
      price: r.price ?? undefined,
      duration: r.duration ?? undefined,
      prices: r.prices ?? undefined,
      durations: r.durations ?? undefined,
      variants: r.variants ?? undefined,
      note: r.note ?? undefined,
      active: r.active,
    });
  }
  return cats;
}

export function categoriesToRows(categories: Category[]): ServiceRow[] {
  return categories.flatMap((c, ci) =>
    c.services.map((s, si) => ({
      id: s.id,
      category_id: c.id,
      category_name: c.name,
      category_note: c.note ?? null,
      category_promo: !!c.promo,
      category_sort: ci,
      sort: si,
      name: s.name,
      price_type: s.priceType,
      price: s.price ?? null,
      duration: s.duration ?? null,
      prices: s.prices ?? null,
      durations: s.durations ?? null,
      variants: s.variants ?? null,
      note: s.note ?? null,
      active: s.active !== false,
    })),
  );
}

const LS_CATALOG = 'amanas.demo.catalog';
const LS_SETTINGS = 'amanas.demo.settings';
const LS_HOURS = 'amanas.demo.hours';
const LS_BOOKINGS = 'amanas.demo.bookings';

function lsGet<T>(key: string): T | null {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function lsSet(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* almacenamiento no disponible */
  }
}

/** Catálogo completo (incluye servicios inactivos; filtra en la vista pública). */
export async function loadCatalog(): Promise<Catalog> {
  const file = await catalogFile();
  if (supabase) {
    const { data, error } = await supabase.from('services').select('*');
    if (!error && data && data.length) return { sizes: file.sizes, categories: rowsToCategories(data as ServiceRow[]) };
    if (error) console.warn('No se pudo leer services desde Supabase, usando services.json', error);
    return file;
  }
  return { sizes: file.sizes, categories: lsGet<Category[]>(LS_CATALOG) ?? file.categories };
}

export async function saveCatalog(categories: Category[]): Promise<void> {
  if (supabase) {
    const rows = categoriesToRows(categories);
    const { error } = await supabase.from('services').upsert(rows);
    if (error) throw error;
    const ids = rows.map((r) => r.id);
    const { error: delErr } = await supabase.from('services').delete().not('id', 'in', `(${ids.map((i) => `"${i}"`).join(',')})`);
    if (delErr) throw delErr;
    return;
  }
  lsSet(LS_CATALOG, categories);
}

const toHHMM = (t: string | null) => (t ? t.slice(0, 5) : null);

export async function loadSettings(): Promise<{ settings: Settings; hours: WorkingHours[] }> {
  const file = await configFile();
  const { workingHours, ...fileSettings } = file;
  if (supabase) {
    const [s, h] = await Promise.all([
      supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('working_hours').select('*').order('weekday'),
    ]);
    const settings: Settings = s.data
      ? {
          promoActive: s.data.promo_active,
          promoText: s.data.promo_text,
          promoPercent: s.data.promo_percent,
          hoursText: s.data.hours_text,
          slotMinutes: s.data.slot_minutes,
          minLeadMinutes: s.data.min_lead_minutes,
          bookingWindowDays: s.data.booking_window_days,
        }
      : fileSettings;
    const hours: WorkingHours[] = h.data?.length
      ? h.data.map((r) => ({
          weekday: r.weekday,
          open: r.open,
          start: toHHMM(r.start_time)!,
          end: toHHMM(r.end_time)!,
          lunchStart: toHHMM(r.lunch_start),
          lunchEnd: toHHMM(r.lunch_end),
        }))
      : workingHours;
    return { settings, hours };
  }
  return {
    settings: { ...fileSettings, ...(lsGet<Partial<Settings>>(LS_SETTINGS) ?? {}) },
    hours: lsGet<WorkingHours[]>(LS_HOURS) ?? workingHours,
  };
}

export async function saveSettings(s: Settings): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('settings').upsert({
      id: 1,
      promo_active: s.promoActive,
      promo_text: s.promoText,
      promo_percent: s.promoPercent,
      hours_text: s.hoursText,
      slot_minutes: s.slotMinutes,
      min_lead_minutes: s.minLeadMinutes,
      booking_window_days: s.bookingWindowDays,
    });
    if (error) throw error;
    return;
  }
  lsSet(LS_SETTINGS, s);
}

export async function saveHours(hours: WorkingHours[]): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('working_hours').upsert(
      hours.map((h) => ({
        weekday: h.weekday,
        open: h.open,
        start_time: h.start,
        end_time: h.end,
        lunch_start: h.lunchStart || null,
        lunch_end: h.lunchEnd || null,
      })),
    );
    if (error) throw error;
    return;
  }
  lsSet(LS_HOURS, hours);
}

// ---------- Reservas ----------

const demoBookings = () => lsGet<Booking[]>(LS_BOOKINGS) ?? [];

/** Solo inicio/fin de las reservas activas: el público nunca ve datos de otros clientes. */
export async function getBusy(fromIso: string, toIso: string): Promise<BusyInterval[]> {
  if (supabase) {
    const { data, error } = await supabase.rpc('get_busy', { p_from: fromIso, p_to: toIso });
    if (error) throw error;
    return (data as { start_at: string; end_at: string }[]).map((r) => ({ start: r.start_at, end: r.end_at }));
  }
  return demoBookings()
    .filter((b) => b.status !== 'cancelled' && b.end_at > fromIso && b.start_at < toIso)
    .map((b) => ({ start: b.start_at, end: b.end_at }));
}

export class SlotTakenError extends Error {}

export async function createBooking(b: NewBooking): Promise<string> {
  if (supabase) {
    const { data, error } = await supabase.rpc('create_booking', { p: b });
    if (error) {
      if (error.message?.includes('SLOT_TAKEN') || error.code === '23P01') throw new SlotTakenError();
      throw error;
    }
    return data as string;
  }
  const all = demoBookings();
  const s = Date.parse(b.start_at);
  const e = Date.parse(b.end_at);
  if (all.some((x) => x.status !== 'cancelled' && s < Date.parse(x.end_at) && e > Date.parse(x.start_at))) {
    throw new SlotTakenError();
  }
  const id = crypto.randomUUID();
  all.push({ ...b, id, status: 'confirmed', created_at: new Date().toISOString() });
  lsSet(LS_BOOKINGS, all);
  return id;
}

// ---------- Admin ----------

export const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined) || '';
const DEMO_PASSWORD = (import.meta.env.VITE_ADMIN_DEMO_PASSWORD as string | undefined) || 'amanas';
const SS_DEMO_ADMIN = 'amanas.demo.admin';

export async function adminSession(): Promise<boolean> {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return false;
    const { data: ok } = await supabase.rpc('is_admin');
    return !!ok;
  }
  return sessionStorage.getItem(SS_DEMO_ADMIN) === '1';
}

export async function adminSignIn(email: string, password: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('Email o contraseña incorrectos');
    if (!(await adminSession())) {
      await supabase.auth.signOut();
      throw new Error('Esta cuenta no tiene acceso al panel');
    }
    return;
  }
  if (password !== DEMO_PASSWORD) throw new Error('Contraseña incorrecta');
  sessionStorage.setItem(SS_DEMO_ADMIN, '1');
}

export async function adminSignOut(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
  sessionStorage.removeItem(SS_DEMO_ADMIN);
}

export async function listBookings(fromIso: string, toIso: string): Promise<Booking[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .gte('start_at', fromIso)
      .lt('start_at', toIso)
      .order('start_at');
    if (error) throw error;
    return data as Booking[];
  }
  return demoBookings()
    .filter((b) => b.start_at >= fromIso && b.start_at < toIso)
    .sort((a, b) => a.start_at.localeCompare(b.start_at));
}

export async function cancelBooking(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id);
    if (error) throw error;
    return;
  }
  lsSet(
    LS_BOOKINGS,
    demoBookings().map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)),
  );
}

export async function moveBooking(id: string, start_at: string, end_at: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('bookings').update({ start_at, end_at }).eq('id', id);
    if (error) {
      if (error.code === '23P01') throw new SlotTakenError();
      throw error;
    }
    return;
  }
  const all = demoBookings();
  const s = Date.parse(start_at);
  const e = Date.parse(end_at);
  if (all.some((x) => x.id !== id && x.status !== 'cancelled' && s < Date.parse(x.end_at) && e > Date.parse(x.start_at))) {
    throw new SlotTakenError();
  }
  lsSet(
    LS_BOOKINGS,
    all.map((b) => (b.id === id ? { ...b, start_at, end_at } : b)),
  );
}
