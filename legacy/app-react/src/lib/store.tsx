import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadCatalog, loadSettings } from './api';
import { summarize, type CartSummary } from './pricing';
import type { CartItem, Catalog, Settings, SizeId, WorkingHours } from './types';
import type { BookingInfo } from './links';

export interface Customer {
  name: string;
  phone: string;
  email: string;
  notes: string;
  accepted: boolean;
}

export interface Slot {
  date: string;
  min: number;
}

interface Persisted {
  cart: CartItem[];
  size: SizeId | null;
  slot: Slot | null;
  customer: Customer;
}

const SS_KEY = 'amanas.booking';
const emptyCustomer: Customer = { name: '', phone: '', email: '', notes: '', accepted: false };

function restore(): Persisted {
  try {
    const v = sessionStorage.getItem(SS_KEY);
    if (v) return { cart: [], size: null, slot: null, customer: emptyCustomer, ...JSON.parse(v) };
  } catch {
    /* ignorar */
  }
  return { cart: [], size: null, slot: null, customer: emptyCustomer };
}

interface Store extends Persisted {
  catalog: Catalog | null;
  settings: Settings | null;
  hours: WorkingHours[];
  loadError: boolean;
  summary: CartSummary | null;
  sheetOpen: boolean;
  setSheetOpen: (v: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  setSize: (s: SizeId | null) => void;
  toggle: (serviceId: string, variantId?: string) => void;
  setVariant: (serviceId: string, variantId: string) => void;
  remove: (serviceId: string) => void;
  inCart: (serviceId: string) => CartItem | undefined;
  setSlot: (s: Slot | null) => void;
  setCustomer: (c: Customer) => void;
  confirmed: BookingInfo | null;
  finish: (info: BookingInfo) => void;
  reload: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [hours, setHours] = useState<WorkingHours[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [state, setState] = useState<Persisted>(restore);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<BookingInfo | null>(null);
  const toastTimer = useRef<number>();

  const reload = useCallback(() => {
    setLoadError(false);
    Promise.all([loadCatalog(), loadSettings()])
      .then(([c, s]) => {
        setCatalog(c);
        setSettings(s.settings);
        setHours(s.hours);
      })
      .catch((e) => {
        console.error(e);
        setLoadError(true);
      });
  }, []);

  useEffect(reload, [reload]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SS_KEY, JSON.stringify(state));
    } catch {
      /* ignorar */
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const summary = useMemo(
    () => (catalog && settings ? summarize(catalog, state.cart, settings, state.size) : null),
    [catalog, settings, state.cart, state.size],
  );

  const store: Store = {
    ...state,
    catalog,
    settings,
    hours,
    loadError,
    summary,
    sheetOpen,
    setSheetOpen,
    toast,
    showToast,
    // Cambiar la talla o los servicios cambia la duración: la hora elegida deja de ser válida.
    setSize: (size) => setState((s) => ({ ...s, size, slot: s.size === size ? s.slot : null })),
    toggle: (serviceId, variantId) =>
      setState((s) => ({
        ...s,
        slot: null,
        cart: s.cart.some((i) => i.serviceId === serviceId)
          ? s.cart.filter((i) => i.serviceId !== serviceId)
          : [...s.cart, { serviceId, variantId }],
      })),
    setVariant: (serviceId, variantId) =>
      setState((s) => ({ ...s, cart: s.cart.map((i) => (i.serviceId === serviceId ? { ...i, variantId } : i)) })),
    remove: (serviceId) => setState((s) => ({ ...s, slot: null, cart: s.cart.filter((i) => i.serviceId !== serviceId) })),
    inCart: (serviceId) => state.cart.find((i) => i.serviceId === serviceId),
    setSlot: (slot) => setState((s) => ({ ...s, slot })),
    setCustomer: (customer) => setState((s) => ({ ...s, customer })),
    confirmed,
    finish: (info) => {
      setConfirmed(info);
      setState((s) => ({ cart: [], size: s.size, slot: null, customer: { ...s.customer, notes: '', accepted: false } }));
    },
    reload,
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fuera de StoreProvider');
  return s;
}
