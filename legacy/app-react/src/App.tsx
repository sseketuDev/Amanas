import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './lib/store';
import { DEMO } from './lib/api';
import { Home } from './pages/Home';
import { DateStep } from './pages/DateStep';
import { DetailsStep } from './pages/DetailsStep';
import { ConfirmStep } from './pages/ConfirmStep';
import { Success } from './pages/Success';
import { SummarySheet } from './components/SummarySheet';
import { AsideCtx } from './components/BottomBar';

// El panel de administración se carga aparte para que la web pública sea más liviana.
const Admin = lazy(() => import('./admin/Admin'));

export function App() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) {
    return (
      <Suspense fallback={<p className="center-msg">Cargando…</p>}>
        <Admin />
      </Suspense>
    );
  }
  return (
    <StoreProvider>
      <PublicApp />
    </StoreProvider>
  );
}

function PublicApp() {
  const { catalog, settings, loadError, reload, toast } = useStore();
  const { pathname } = useLocation();
  const [asideEl, setAsideEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    // Los pasos parten arriba; las pestañas de la portada mantienen la posición.
    if (['/fecha', '/datos', '/confirmar', '/reserva-confirmada'].includes(pathname)) window.scrollTo(0, 0);
  }, [pathname]);

  if (loadError) {
    return (
      <div className="app center-msg">
        <p>No pudimos cargar los servicios.</p>
        <button className="btn" onClick={reload}>
          Reintentar
        </button>
      </div>
    );
  }
  if (!catalog || !settings) return <div className="app center-msg muted">Cargando…</div>;

  return (
    <div className="app">
      {DEMO && <div className="demo-flag">Modo demo: las reservas se guardan solo en este navegador.</div>}
      <AsideCtx.Provider value={asideEl}>
      <div className="layout">
      <div className="main-col">
      <Routes>
        <Route path="/" element={<Home tab="servicios" />} />
        <Route path="/servicios" element={<Home tab="servicios" />} />
        <Route path="/especialista" element={<Home tab="especialista" />} />
        <Route path="/buscar" element={<Home tab="buscar" />} />
        <Route path="/informacion" element={<Home tab="informacion" />} />
        <Route path="/fecha" element={<DateStep />} />
        <Route path="/datos" element={<DetailsStep />} />
        <Route path="/confirmar" element={<ConfirmStep />} />
        <Route path="/reserva-confirmada" element={<Success />} />
        <Route path="*" element={<Navigate to="/servicios" replace />} />
      </Routes>
      </div>
      {/* Escritorio: aquí se dibuja el panel "Tu reserva" (ver BottomBar) */}
      <aside className="side-col" ref={setAsideEl} aria-label="Tu reserva" />
      </div>
      </AsideCtx.Provider>
      <SummarySheet />
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
