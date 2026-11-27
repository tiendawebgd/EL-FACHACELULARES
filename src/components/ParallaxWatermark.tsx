import { useEffect, useState } from 'react';
import { getTransparentLogoDataUrl, LOGO_BANNER_URL } from '../utils/logoProcessor';

interface ParallaxWatermarkProps {
  prominent?: boolean;
  sidebarOffsetClass?: string;
}

export function ParallaxWatermark({
  prominent = false,
  sidebarOffsetClass = 'lg:pl-64',
}: ParallaxWatermarkProps) {
  const [logoSrc, setLogoSrc] = useState<string>(LOGO_BANNER_URL);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; tx: number; ty: number }>({
    rx: -5,
    ry: 8,
    tx: 0,
    ty: 0,
  });

  useEffect(() => {
    let active = true;
    getTransparentLogoDataUrl(LOGO_BANNER_URL, { removeEdgeBlack: true, blackThreshold: 24 })
      .then((url) => {
        if (active) setLogoSrc(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      const rotScale = prominent ? 1.35 : 1;
      const moveScale = prominent ? 1.5 : 1;
      setTilt({
        rx: -ny * 9 * rotScale,
        ry: nx * 12 * rotScale,
        tx: nx * 14 * moveScale,
        ty: ny * 10 * moveScale,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [prominent]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden select-none transition-opacity duration-300 ${
        prominent ? 'z-[65]' : `z-0 ${sidebarOffsetClass}`
      }`}
    >
      <div
        className={`parallax-watermark-layer h-auto transition-transform duration-200 ease-out ${
          prominent
            ? 'w-[min(88vw,680px)] opacity-[0.28] drop-shadow-[0_26px_42px_rgba(15,23,42,0.28)]'
            : 'w-[min(78vw,520px)] opacity-[0.11] drop-shadow-[0_18px_28px_rgba(15,23,42,0.22)]'
        }`}
        style={{
          transform: `perspective(960px) translate3d(${tilt.tx}px, ${tilt.ty}px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${prominent ? 1.04 : 1})`,
        }}
      >
        <img
          src={logoSrc}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-auto object-contain rounded-2xl"
        />
      </div>
    </div>
  );
}
