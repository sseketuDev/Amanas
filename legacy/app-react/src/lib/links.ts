import { hhmm, longDate, money, minutes } from './format';
import { salonToUtc } from './time';
import type { BookingLine, SizeId } from './types';

export const SALON = {
  name: 'Amanas Salón de Belleza',
  stylist: 'Yunior Amanas',
  address: "O'Higgins 400, Galería Cordillera 1, local 2, Los Andes",
  phoneDisplay: '+56 9 7542 8530',
  phone: '56975428530',
  instagram: 'salonamanas',
};

export const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${SALON.address}, Chile`);
export const mapsEmbedUrl = 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(`${SALON.address}, Chile`);
export const instagramUrl = `https://www.instagram.com/${SALON.instagram}/`;

export function whatsappUrl(text?: string): string {
  return `https://wa.me/${SALON.phone}` + (text ? `?text=${encodeURIComponent(text)}` : '');
}

export const sizePhotoText = 'Hola Amanas 👑 No sé cuál es mi talla de cabello. Les envío una foto para que me orienten.';

export function quoteText(serviceName: string): string {
  return (
    `Hola Amanas 👑 Quiero cotizar el servicio "${serviceName}".\n\n` +
    'Les envío:\n1) Una foto actual de mi cabello (con buena luz, de espalda)\n2) Una foto de referencia del resultado que busco\n\n¡Gracias!'
  );
}

export interface BookingInfo {
  name: string;
  phone: string;
  date: string;
  startMin: number;
  duration: number;
  lines: BookingLine[];
  size: SizeId | null;
  total: number;
  notes?: string;
}

export function bookingText(b: BookingInfo): string {
  const services = b.lines.map((l) => `• ${l.name}${l.variant ? ` (${l.variant})` : ''} – ${l.priceLabel}`).join('\n');
  return [
    'Nueva reserva – Amanas 👑',
    `Cliente: ${b.name}`,
    `Teléfono: ${b.phone}`,
    `Fecha: ${longDate(b.date)}, ${hhmm(b.startMin)} hrs`,
    'Con: Yunior Amanas',
    `Servicios:\n${services}`,
    b.size ? `Talla: ${b.size}` : '',
    `Duración: ${minutes(b.duration)}`,
    `Total estimado: ${money(b.total)} (precio final según evaluación del cabello)`,
    b.notes ? `Notas: ${b.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function gcalStamp(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function googleCalendarUrl(b: BookingInfo): string {
  const start = salonToUtc(b.date, b.startMin);
  const end = salonToUtc(b.date, b.startMin + b.duration);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Amanas Salón de Belleza – ' + b.lines.map((l) => l.name).join(', '),
    dates: `${gcalStamp(start)}/${gcalStamp(end)}`,
    details: `Con Yunior Amanas.\nLlega 10 minutos antes.\nConsultas: ${SALON.phoneDisplay}`,
    location: SALON.address,
    ctz: 'America/Santiago',
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
