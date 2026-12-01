import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useStore, type Customer } from '../lib/store';
import { StepHeader } from '../components/StepHeader';
import { BottomBar } from '../components/BottomBar';

type Errors = Partial<Record<keyof Customer, string>>;

/** Celular chileno: 9 dígitos que empiezan con 9 (se aceptan espacios). */
export const cleanPhone = (p: string) => p.replace(/\D/g, '').replace(/^56/, '');

function validate(c: Customer): Errors {
  const e: Errors = {};
  if (c.name.trim().length < 2) e.name = 'Ingresa tu nombre.';
  if (!/^9\d{8}$/.test(cleanPhone(c.phone))) e.phone = 'Ingresa un celular válido de 9 dígitos (ej: 9 1234 5678).';
  if (c.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) e.email = 'Revisa el formato del email.';
  if (!c.accepted) e.accepted = 'Debes aceptar la política para continuar.';
  return e;
}

export function DetailsStep() {
  const { customer, setCustomer, slot, summary } = useStore();
  const navigate = useNavigate();
  const [errors, setErrors] = useState<Errors>({});

  if (!summary) return null;
  if (!slot || !summary.lines.length) return <Navigate to="/fecha" replace />;

  const set = <K extends keyof Customer>(k: K, v: Customer[K]) => {
    setCustomer({ ...customer, [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const submit = () => {
    const e = validate(customer);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    navigate('/confirmar');
  };

  return (
    <>
      <StepHeader step={2} back="/fecha" />
      <h1 className="page-title">Tus datos</h1>
      <form
        className="section"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="field">
          <label htmlFor="f-name">Nombre y apellido</label>
          <input
            id="f-name"
            className="input"
            autoComplete="name"
            value={customer.name}
            onChange={(e) => set('name', e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'e-name' : undefined}
          />
          {errors.name && <span id="e-name" className="err">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="f-phone">Teléfono</label>
          <div className="phone-wrap">
            <span className="prefix" aria-hidden="true">
              +56
            </span>
            <input
              id="f-phone"
              className="input"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="9 1234 5678"
              value={customer.phone}
              onChange={(e) => set('phone', e.target.value)}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? 'e-phone' : undefined}
            />
          </div>
          {errors.phone && <span id="e-phone" className="err">{errors.phone}</span>}
        </div>

        <div className="field">
          <label htmlFor="f-email">
            Email <span className="opt">(opcional, para recibir la confirmación)</span>
          </label>
          <input
            id="f-email"
            className="input"
            type="email"
            autoComplete="email"
            value={customer.email}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'e-email' : undefined}
          />
          {errors.email && <span id="e-email" className="err">{errors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="f-notes">
            Notas <span className="opt">(opcional)</span>
          </label>
          <textarea
            id="f-notes"
            className="input"
            placeholder="Ej: tengo el cabello decolorado, quiero cubrir canas…"
            maxLength={500}
            value={customer.notes}
            onChange={(e) => set('notes', e.target.value)}
          />
        </div>

        <label className="check" htmlFor="f-accepted">
          <input id="f-accepted" type="checkbox" checked={customer.accepted} onChange={(e) => set('accepted', e.target.checked)} aria-describedby="policy" />
          <span id="policy" className="small">
            Acepto la política del salón: en los servicios de color especiales se paga un abono del 30% después de confirmar, y debo
            llegar 10 minutos antes de mi hora.
          </span>
        </label>
        {errors.accepted && (
          <p className="err" role="alert">
            {errors.accepted}
          </p>
        )}
        <button type="submit" className="sr-only" tabIndex={-1}>
          Continuar
        </button>
      </form>

      <BottomBar onPrimary={submit} />
    </>
  );
}
