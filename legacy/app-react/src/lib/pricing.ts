import { money, minutes, minutesRange } from './format';
import type { BookingLine, CartItem, Catalog, Category, Service, Settings, SizeId } from './types';

export const SIZE_ORDER: SizeId[] = ['Ss', 'S', 'M', 'L', 'XL', 'XxL'];
const sizeIndex = (s: SizeId) => SIZE_ORDER.indexOf(s);

export interface Found {
  service: Service;
  category: Category;
}

export function findService(catalog: Catalog, id: string): Found | undefined {
  for (const category of catalog.categories) {
    const service = category.services.find((s) => s.id === id);
    if (service) return { service, category };
  }
}

export const needsSize = (s: Service) => s.priceType === 'size';

function pricesOf(s: Service, variantId?: string): number[] | undefined {
  if (s.variants?.length) return (s.variants.find((v) => v.id === variantId) ?? s.variants[0]).prices;
  return s.prices;
}

function discount(category: Category, settings: Settings): number {
  return category.promo && settings.promoActive ? settings.promoPercent / 100 : 0;
}

const applyDiscount = (n: number, d: number) => Math.round((n * (1 - d)) / 100) * 100;

export interface PriceView {
  /** texto principal: "$35.000", "desde $35.000", "$35.000 – $60.000", "Precio a cotizar" */
  label: string;
  /** precio antes del descuento, si hay promo */
  original?: string;
  /** valor numérico usado para sumar el total (0 si es a cotizar o falta la talla) */
  value: number;
  durationLabel: string;
  duration: number;
}

export function priceView(
  s: Service,
  category: Category,
  settings: Settings,
  size: SizeId | null,
  variantId?: string,
): PriceView {
  const d = discount(category, settings);
  if (s.priceType === 'quote') {
    return { label: 'Precio a cotizar', value: 0, durationLabel: 'A evaluar', duration: 0 };
  }
  if (s.priceType === 'fixed' || s.priceType === 'from') {
    const base = s.price ?? 0;
    const v = applyDiscount(base, d);
    const pre = s.priceType === 'from' ? 'desde ' : '';
    return {
      label: pre + money(v),
      original: d ? pre + money(base) : undefined,
      value: v,
      durationLabel: minutes(s.duration ?? 0),
      duration: s.duration ?? 0,
    };
  }
  const prices = pricesOf(s, variantId) ?? [];
  const durs = s.durations ?? [];
  if (size) {
    const i = sizeIndex(size);
    const base = prices[i] ?? 0;
    const v = applyDiscount(base, d);
    return {
      label: money(v),
      original: d ? money(base) : undefined,
      value: v,
      durationLabel: minutes(durs[i] ?? 0),
      duration: durs[i] ?? 0,
    };
  }
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  return {
    label: `${money(applyDiscount(lo, d))} – ${money(applyDiscount(hi, d))}`,
    original: d ? `${money(lo)} – ${money(hi)}` : undefined,
    value: 0,
    durationLabel: minutesRange(Math.min(...durs), Math.max(...durs)),
    duration: 0,
  };
}

export interface CartSummary {
  lines: (BookingLine & { found: Found; item: CartItem })[];
  total: number;
  duration: number;
  missingSize: boolean;
  hasFrom: boolean;
}

export function summarize(catalog: Catalog, cart: CartItem[], settings: Settings, size: SizeId | null): CartSummary {
  const lines: CartSummary['lines'] = [];
  let missingSize = false;
  let hasFrom = false;
  for (const item of cart) {
    const found = findService(catalog, item.serviceId);
    if (!found) continue;
    const { service, category } = found;
    if (needsSize(service) && !size) missingSize = true;
    if (service.priceType === 'from') hasFrom = true;
    const pv = priceView(service, category, settings, size, item.variantId);
    const variant = service.variants?.find((v) => v.id === item.variantId) ?? service.variants?.[0];
    lines.push({
      serviceId: service.id,
      name: service.name,
      variant: variant?.label,
      price: pv.value,
      priceLabel: pv.label,
      duration: pv.duration,
      found,
      item,
    });
  }
  return {
    lines,
    total: lines.reduce((a, l) => a + l.price, 0),
    duration: lines.reduce((a, l) => a + l.duration, 0),
    missingSize,
    hasFrom,
  };
}
