import { useCallback, useEffect, useState } from 'react';
import { Crown, LogOut } from 'lucide-react';
import { ADMIN_EMAIL, DEMO, adminSession, adminSignIn, adminSignOut } from '../lib/api';
import { Agenda } from './Agenda';
import { ServicesEditor } from './ServicesEditor';
import { HoursEditor } from './HoursEditor';

type Tab = 'agenda' | 'servicios' | 'horario';

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('agenda');

  useEffect(() => {
    document.title = 'Panel – Amanas';
    adminSession().then(setAuthed);
  }, []);

  const logout = useCallback(async () => {
    await adminSignOut();
    setAuthed(false);
  }, []);

  if (authed === null) return <p className="center-msg">Cargando…</p>;
  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  return (
    <div className="admin">
      <div className="admin-head">
        <h1>
          <Crown size={22} aria-hidden="true" /> Panel Amanas
        </h1>
        <button className="btn outline small" onClick={logout}>
          <LogOut size={16} /> Salir
        </button>
      </div>
      {DEMO && <p className="demo-flag">Modo demo: los cambios se guardan solo en este navegador.</p>}
      <nav className="tabs" aria-label="Secciones del panel">
        {(
          [
            ['agenda', 'Agenda'],
            ['servicios', 'Servicios y precios'],
            ['horario', 'Horario y promo'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} className={`pill${tab === id ? ' active' : ''}`} aria-pressed={tab === id} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
      {tab === 'agenda' && <Agenda />}
      {tab === 'servicios' && <ServicesEditor />}
      {tab === 'horario' && <HoursEditor />}
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const askEmail = !DEMO && !ADMIN_EMAIL;

  return (
    <div className="app" style={{ padding: '60px 20px' }}>
      <h1 className="logo" style={{ color: 'var(--black)', justifyContent: 'center' }}>
        <Crown size={28} aria-hidden="true" /> Amanas
      </h1>
      <p className="muted" style={{ textAlign: 'center' }}>
        Panel de administración
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError('');
          try {
            await adminSignIn(email, password);
            onDone();
          } catch (err) {
            setError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {askEmail && (
          <div className="field">
            <label htmlFor="a-email">Email</label>
            <input id="a-email" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
        )}
        <div className="field">
          <label htmlFor="a-pass">Contraseña</label>
          <input
            id="a-pass"
            className="input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
          />
        </div>
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
        <button className="btn block" disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
