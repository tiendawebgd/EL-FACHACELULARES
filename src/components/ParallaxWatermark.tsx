import { useEffect, useState } from 'react';
import {
  getTransparentLogoDataUrl,
  LOGO_BANNER_URL,
  LOGO_MASCOT_URL,
} from '../utils/logoProcessor';

interface ParallaxWatermarkProps {
  prominent?: boolean;
  sidebarOffsetClass?: string;
}

interface ScatteredWatermarkItem {
  id: string;
  variant: 'banner' | 'mascot';
  posClass: string;
  sizeClass: string;
  opacityClass: string;
  baseRotate: number;
  depth: number;
}

const WELCOME_SCATTER_ITEMS: ScatteredWatermarkItem[] = [
  {
    id: 'tl-mascot',
    variant: 'mascot',
    posClass: 'top-[4%] left-[4%] sm:left-[7%]',
    sizeClass: 'w-24 sm:w-32 md:w-36',
    opacityClass: 'opacity-[0.22]',
    baseRotate: -14,
    depth: 1.4,
  },
  {
    id: 'tc-banner',
    variant: 'banner',
    posClass: 'top-[3%] left-[48%] -translate-x-1/2 hidden sm:block',
    sizeClass: 'w-44 md:w-56',
    opacityClass: 'opacity-[0.14]',
    baseRotate: 5,
    depth: 0.8,
  },
  {
    id: 'tr-mascot',
    variant: 'mascot',
    posClass: 'top-[6%] right-[4%] sm:right-[8%]',
    sizeClass: 'w-20 sm:w-28 md:w-32',
    opacityClass: 'opacity-[0.20]',
    baseRotate: 16,
    depth: 1.7,
  },
  {
    id: 'ml-banner',
    variant: 'banner',
    posClass: 'top-[42%] left-[-4%] sm:left-[3%] -translate-y-1/2',
    sizeClass: 'w-40 sm:w-52 md:w-64',
    opacityClass: 'opacity-[0.18]',
    baseRotate: -9,
    depth: 1.1,
  },
  {
    id: 'mr-mascot',
    variant: 'mascot',
    posClass: 'top-[36%] right-[2%] sm:right-[5%] -translate-y-1/2',
    sizeClass: 'w-24 sm:w-32 md:w-40',
    opacityClass: 'opacity-[0.22]',
    baseRotate: 12,
    depth: 1.85,
  },
  {
    id: 'mr-low-banner',
    variant: 'banner',
    posClass: 'top-[68%] right-[3%] sm:right-[10%] hidden md:block',
    sizeClass: 'w-48 lg:w-56',
    opacityClass: 'opacity-[0.15]',
    baseRotate: -7,
    depth: 0.95,
  },
  {
    id: 'bl-mascot',
    variant: 'mascot',
    posClass: 'bottom-[5%] left-[5%] sm:left-[10%]',
    sizeClass: 'w-24 sm:w-32 md:w-36',
    opacityClass: 'opacity-[0.21]',
    baseRotate: 11,
    depth: 1.55,
  },
  {
    id: 'bc-banner',
    variant: 'banner',
    posClass: 'bottom-[3%] left-[52%] -translate-x-1/2 hidden sm:block',
    sizeClass: 'w-48 md:w-60',
    opacityClass: 'opacity-[0.14]',
    baseRotate: -4,
    depth: 0.75,
  },
  {
    id: 'br-mascot',
    variant: 'mascot',
    posClass: 'bottom-[6%] right-[5%] sm:right-[8%]',
    sizeClass: 'w-22 sm:w-28 md:w-36',
    opacityClass: 'opacity-[0.24]',
    baseRotate: -16,
    depth: 1.95,
  },
  {
    id: 'center-halo',
    variant: 'banner',
    posClass: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
    sizeClass: 'w-[min(86vw,540px)]',
    opacityClass: 'opacity-[0.10]',
    baseRotate: 0,
    depth: 0.65,
  },
];

export function ParallaxWatermark({
  prominent = false,
  sidebarOffsetClass = 'lg:pl-64',
}: ParallaxWatermarkProps) {
  const [bannerSrc, setBannerSrc] = useState<string>(LOGO_BANNER_URL);
  const [mascotSrc, setMascotSrc] = useState<string>(LOGO_MASCOT_URL);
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
    getTransparentLogoDataUrl(LOGO_MASCOT_URL, { removeEdgeBlack: true, blackThreshold: 32 })
      .then((url) => {
        if (active) setMascotSrc(url);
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
          const src = item.variant === 'banner' ? bannerSrc : mascotSrc;
          const dx = tilt.tx * item.depth;
          const dy = tilt.ty * item.depth;
          const rx = tilt.rx * Math.min(1.4, item.depth);
          const ry = tilt.ry * Math.min(1.4, item.depth);
          return (
            <div key={item.id} className={`absolute ${item.posClass}`}>
              <div
                className={`parallax-watermark-layer transition-transform duration-200 ease-out ${item.sizeClass} ${item.opacityClass} drop-shadow-[0_18px_28px_rgba(15,23,42,0.22)]`}
                style={{
                  transform: `perspective(960px) translate3d(${dx}px, ${dy}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${item.baseRotate}deg)`,
                }}
              >
                <img
                  src={src}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain rounded-2xl"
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
