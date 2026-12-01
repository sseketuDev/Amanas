export type SizeId = 'Ss' | 'S' | 'M' | 'L' | 'XL' | 'XxL';

export interface Size {
  id: SizeId;
  label: string;
  help: string;
}

export interface Variant {
  id: string;
  label: string;
  prices: number[];
}

export type PriceType = 'fixed' | 'from' | 'size' | 'quote';

export interface Service {
  id: string;
  name: string;
  priceType: PriceType;
  /** fixed / from */
  price?: number;
  /** minutos; fixed / from */
  duration?: number;
  /** size: un precio por talla (Ss..XxL) */
  prices?: number[];
  /** size: minutos por talla (Ss..XxL) */
  durations?: number[];
  variants?: Variant[];
  note?: string;
  active?: boolean;
}

export interface Category {
  id: string;
  name: string;
  note?: string;
  /** los servicios de esta categoría reciben el descuento de la promo */
  promo?: boolean;
  services: Service[];
}

export interface Catalog {
  sizes: Size[];
  categories: Category[];
}

export interface WorkingHours {
  weekday: number; // 0 = domingo
  open: boolean;
  start: string; // HH:MM
  end: string;
  lunchStart: string | null;
  lunchEnd: string | null;
}

export interface Settings {
  promoActive: boolean;
  promoText: string;
  promoPercent: number;
  hoursText: string;
  slotMinutes: number;
  minLeadMinutes: number;
  bookingWindowDays: number;
}

export interface CartItem {
  serviceId: string;
  variantId?: string;
}

export interface BusyInterval {
  start: string; // ISO
  end: string;
}

export interface BookingLine {
  serviceId: string;
  name: string;
  variant?: string;
  price: number;
  priceLabel: string;
  duration: number;
}

export interface Booking {
  id: string;
  start_at: string;
  end_at: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  notes: string | null;
  size: SizeId | null;
  services: BookingLine[];
  total_price: number;
  duration_minutes: number;
  status: 'confirmed' | 'cancelled';
  created_at?: string;
}

export interface NewBooking {
  start_at: string;
  end_at: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  notes: string | null;
  size: SizeId | null;
  services: BookingLine[];
  total_price: number;
  duration_minutes: number;
}
