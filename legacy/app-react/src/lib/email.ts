// Email de confirmación al cliente enviado directo desde el navegador con EmailJS
// (no requiere servidor, compatible con GitHub Pages).
// Configura en emailjs.com un servicio y una plantilla que use estas variables:
// {{to_email}} {{to_name}} {{fecha}} {{servicios}} {{talla}} {{duracion}} {{total}} {{direccion}} {{telefono_salon}}
import { capitalize, hhmm, longDate, minutes, money } from './format';
import { SALON, type BookingInfo } from './links';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

export const EMAIL_ENABLED = !!(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

export async function sendConfirmationEmail(to: string, b: BookingInfo): Promise<void> {
  if (!EMAIL_ENABLED) return;
  try {
    const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: {
          to_email: to,
          to_name: b.name,
          fecha: `${capitalize(longDate(b.date))}, ${hhmm(b.startMin)} hrs`,
          servicios: b.lines.map((l) => `• ${l.name}${l.variant ? ` (${l.variant})` : ''} – ${l.priceLabel}`).join('\n'),
          talla: b.size ?? '—',
          duracion: minutes(b.duration),
          total: `${money(b.total)} (precio final según evaluación del cabello)`,
          direccion: SALON.address,
          telefono_salon: SALON.phoneDisplay,
        },
      }),
    });
    if (!r.ok) console.warn('EmailJS', r.status, await r.text());
  } catch (e) {
    // El email es un extra: si falla, la reserva igual queda guardada.
    console.warn('No se pudo enviar el email de confirmación', e);
  }
}
