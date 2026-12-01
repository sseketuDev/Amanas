import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STEPS = ['Servicios', 'Fecha y hora', 'Tus datos', 'Confirmar'];

export function StepHeader({ step, back }: { step: number; back: string }) {
  const navigate = useNavigate();
  return (
    <div className="step-head">
      <button className="icon-btn" style={{ border: 0 }} onClick={() => navigate(back)} aria-label="Volver al paso anterior">
        <ArrowLeft size={22} />
      </button>
      <span className="label">
        Paso {step + 1} de {STEPS.length} · {STEPS[step]}
      </span>
      <span className="steps-dots" aria-hidden="true">
        {STEPS.map((s, i) => (
          <i key={s} className={i <= step ? 'on' : ''} />
        ))}
      </span>
    </div>
  );
}

export function WithYunior() {
  return (
    <p className="with-line">
      <span className="avatar-y" style={{ width: 28, height: 28, fontSize: 13 }} aria-hidden="true">
        Y
      </span>
      Con Yunior Amanas
    </p>
  );
}
