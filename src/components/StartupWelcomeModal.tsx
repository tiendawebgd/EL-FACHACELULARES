import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface StartupWelcomeModalProps {
  open: boolean;
  onStart: () => void;
}

export function StartupWelcomeModal({ open, onStart }: StartupWelcomeModalProps) {
  const [logoTilt, setLogoTilt] = useState<{ rx: number; ry: number }>({ rx: -4, ry: 6 });

  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      setLogoTilt({
        rx: -ny * 12,
        ry: nx * 16,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onStart]);

  if (!open) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[62] welcome-studio-backdrop overflow-hidden"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="startup-welcome-heading"
        className="fixed inset-0 z-[75] flex items-center justify-center p-4"
      >
        <div className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto bg-white/96 backdrop-blur-xl rounded-2xl border border-white/25 shadow-[0_28px_70px_rgba(2,6,23,0.55)] p-7 sm:p-9 text-center">
          <div className="mx-auto mb-5 flex justify-center">
            <div
              className="parallax-watermark-layer relative inline-flex items-center justify-center p-3 rounded-2xl bg-white border border-slate-200/90 shadow-[0_14px_30px_rgba(15,23,42,0.12)] transition-transform duration-200 ease-out"
              style={{
                transform: `perspective(720px) rotateX(${logoTilt.rx}deg) rotateY(${logoTilt.ry}deg)`,
              }}
            >
              <BrandLogo variant="mascot" className="w-20 h-20 sm:w-22 sm:h-22 object-contain" />
            </div>
          </div>

          <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
            El Facha Celulares
          </p>

          <h1
            id="startup-welcome-heading"
            className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight mt-1.5 text-balance"
          >
            Bienvenido a un nuevo día
          </h1>

          <p className="text-sm sm:text-base text-slate-600 mt-2 mb-7 font-medium">
            ¿Listo para comenzar?
          </p>

          <button
            type="button"
            autoFocus
            onClick={onStart}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Comenzar</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </>
  );
}
