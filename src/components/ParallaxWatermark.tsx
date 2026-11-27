import { useEffect, useState } from 'react';
import { getTransparentLogoDataUrl, LOGO_BANNER_URL } from '../utils/logoProcessor';

interface ParallaxWatermarkProps {
  prominent?: boolean;
  sidebarOffsetClass?: string;
}

interface ScatteredWatermarkItem {
  id: string;
  posClass: string;
  sizeClass: string;
  opacityClass: string;
  baseRotate: number;
  depth: number;
}

const WELCOME_SCATTER_ITEMS: ScatteredWatermarkItem[] = [
  {
    id: 'corner-top-left',
    posClass: 'top-4 left-4 sm:top-6 sm:left-6 lg:top-8 lg:left-8',
    sizeClass: 'w-[clamp(112px,min(20vw,28dvh),270px)]',
    opacityClass: 'opacity-60',
    baseRotate: -4,
    depth: 0.45,
  },
  {
    id: 'corner-top-right',
    posClass: 'top-4 right-4 sm:top-6 sm:right-6 lg:top-8 lg:right-8',
    sizeClass: 'w-[clamp(112px,min(20vw,28dvh),270px)]',
    opacityClass: 'opacity-60',
    baseRotate: 4,
    depth: 0.45,
  },
  {
    id: 'corner-bottom-left',
    posClass: 'bottom-4 left-4 sm:bottom-6 sm:left-6 lg:bottom-8 lg:left-8',
    sizeClass: 'w-[clamp(112px,min(20vw,28dvh),270px)]',
    opacityClass: 'opacity-60',
    baseRotate: 4,
    depth: 0.45,
  },
  {
    id: 'corner-bottom-right',
    posClass: 'bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8',
    sizeClass: 'w-[clamp(112px,min(20vw,28dvh),270px)]',
    opacityClass: 'opacity-60',
    baseRotate: -4,
    depth: 0.45,
  },
  {
    id: 'center-main',
    posClass: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
    sizeClass: 'w-[min(92vw,780px,92dvh)]',
    opacityClass: 'opacity-35',
    baseRotate: 0,
    depth: 0.65,
  },
];

export function ParallaxWatermark({
  prominent = false,
  sidebarOffsetClass = 'lg:pl-64',
}: ParallaxWatermarkProps) {
  const [bannerSrc, setBannerSrc] = useState<string>(LOGO_BANNER_URL);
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
        if (active) setBannerSrc(url);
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

  if (prominent) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[65] overflow-hidden select-none"
      >
        {WELCOME_SCATTER_ITEMS.map((item) => {
          const dx = tilt.tx * item.depth;
          const dy = tilt.ty * item.depth;
          const rx = tilt.rx * Math.min(1.25, item.depth + 0.35);
          const ry = tilt.ry * Math.min(1.25, item.depth + 0.35);
          const isCenter = item.id === 'center-main';
          return (
            <div key={item.id} className={`absolute ${item.posClass}`}>
              <div
                className={`parallax-watermark-layer transition-transform duration-200 ease-out rounded-xl overflow-hidden border border-white/15 ${item.sizeClass} ${item.opacityClass} ${
                  isCenter
                    ? 'shadow-[0_24px_60px_rgba(2,6,23,0.55)]'
                    : 'shadow-[0_14px_34px_rgba(2,6,23,0.45)]'
                }`}
                style={{
                  transform: `perspective(960px) translate3d(${dx}px, ${dy}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${item.baseRotate}deg)`,
                }}
              >
                <img
                  src={bannerSrc}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain block"
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden select-none transition-opacity duration-300 z-0 ${sidebarOffsetClass}`}
    >
      <div
        className="parallax-watermark-layer h-auto transition-transform duration-200 ease-out w-[min(78vw,520px)] opacity-[0.11] drop-shadow-[0_18px_28px_rgba(15,23,42,0.22)]"
        style={{
          transform: `perspective(960px) translate3d(${tilt.tx}px, ${tilt.ty}px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <img
          src={bannerSrc}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-auto object-contain rounded-2xl"
        />
      </div>
    </div>
  );
}
