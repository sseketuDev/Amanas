import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../lib/store';
import { SummaryContent } from './SummaryContent';

/** Panel que sube desde abajo con la selección actual. */
export function SummarySheet() {
  const { sheetOpen, setSheetOpen, summary } = useStore();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!sheetOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheetOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [sheetOpen, setSheetOpen]);

  if (!sheetOpen) return null;

  return (
    <>
      <div className="sheet-backdrop" onClick={() => setSheetOpen(false)} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="sheet-head">
          <h2 id="sheet-title">Tus servicios ({summary?.lines.length ?? 0})</h2>
          <button ref={closeRef} className="icon-btn" onClick={() => setSheetOpen(false)} aria-label="Cerrar resumen">
            <X size={20} />
          </button>
        </div>
        <div className="sheet-body">
          <SummaryContent onNavigate={() => setSheetOpen(false)} />
        </div>
      </div>
    </>
  );
}
