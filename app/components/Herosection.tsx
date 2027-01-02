'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

const FRAME_COUNT = 203;
const FRAME_DIGITS = 3;

function padLeft(num: number, digits: number) {
  return String(num).padStart(digits, '0');
}

export default function HeroFramesWheel() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  const paths = useMemo(() => {
    const getSrc = (frameIndex: number) => {
      return `/frames(1)/frame-${padLeft(frameIndex + 1, FRAME_DIGITS)}.webp`;
    };
    return { getSrc };
  }, []);

  useEffect(() => {
    const heroEl = heroRef.current;
    const canvas = canvasRef.current;
    if (!heroEl || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let destroyed = false;

    // 1. Setup Memory Arrays
    const frames: (HTMLImageElement | null)[] = new Array(FRAME_COUNT).fill(null);
    const frameReady: boolean[] = new Array(FRAME_COUNT).fill(false);
    const requested: boolean[] = new Array(FRAME_COUNT).fill(false);

    const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
    const needsRedrawRef = { current: true };

    // 2. Smart Preloader
    const loadFrame = (idx: number, onReady?: () => void) => {
      if (requested[idx] || idx < 0 || idx >= FRAME_COUNT) return;
      requested[idx] = true;

      const img = new Image();
      img.decoding = 'async';
      img.src = paths.getSrc(idx);
      frames[idx] = img;

      let settled = false;
      const markReady = () => {
        if (settled || destroyed) return;
        settled = true;
        frameReady[idx] = true;
        needsRedrawRef.current = true;
        if (idx === 0) {
          drawCover(img);
        }
        onReady?.();
      };

      img.onload = markReady;
      img.decode?.().then(markReady).catch(() => {});
    };

    const preloadWindow = (center: number, radius: number) => {
      for (let d = -radius; d <= radius; d++) {
        const raw = center + d;
        if (raw >= 0 && raw < FRAME_COUNT) {
          loadFrame(raw);
        }
      }
    };

    const scheduleBackgroundPreload = () => {
      const run = () => {
        if (destroyed) return;
        for (let i = 0; i < FRAME_COUNT; i++) loadFrame(i);
      };
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        (window as any).requestIdleCallback(run, { timeout: 1500 });
      } else {
        setTimeout(run, 250);
      }
    };

    // Load frame 0 first for instant paint, then queue the rest
    loadFrame(0, () => {
      preloadWindow(0, 12);
      for (let i = 1; i < Math.min(FRAME_COUNT, 60); i++) loadFrame(i);
      scheduleBackgroundPreload();
    });

   // 3. Handle High-DPI Displays (True Retina resolution)
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      // Force high-quality bicubic resampling on resize
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    };

    resize();

    const ro = new ResizeObserver(() => {
      resize();
      needsRedrawRef.current = true;
    });
    ro.observe(canvas);

// 4. Canvas Drawing Math (Sharp native scaling instead of CSS stretching)
    const drawCover = (img: HTMLImageElement, zoom = 1) => {
      const cw = canvas.width;
      const ch = canvas.height;
      if (!cw || !ch) return;

      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!iw || !ih) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const scale = Math.max(cw / iw, ch / ih) * zoom;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const lastFrameRef = { current: -1 };

    const findNearestReady = (idx: number, radius: number) => {
      if (frameReady[idx]) return idx;
      for (let d = 1; d <= radius; d++) {
        const left = Math.max(0, idx - d);
        const right = Math.min(FRAME_COUNT - 1, idx + d);
        if (frameReady[left]) return left;
        if (frameReady[right]) return right;
      }
      return -1;
    };

    // 5. Core Render Loop
    let rafId = 0;
    const tick = () => {
      if (destroyed) return;

      const start = heroEl.offsetTop;
      const end = start + heroEl.offsetHeight - window.innerHeight;
      const denom = Math.max(1, end - start);

      const scrollY = window.scrollY || window.pageYOffset;
      const t = clamp01((scrollY - start) / denom);

      const frameFloat = t * (FRAME_COUNT - 1);
      const idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(frameFloat)));

      preloadWindow(idx, 18);

      if (canvasWrapRef.current) {
        const scale = 1.1 - t * 0.04;
        const rotate = (t - 0.5) * -1.0;
        canvasWrapRef.current.style.transform = `scale(${scale}) rotate(${rotate}deg)`;
      }

      const drawIdx = findNearestReady(idx, 24);
      if (
        drawIdx !== -1 &&
        (drawIdx !== lastFrameRef.current || needsRedrawRef.current)
      ) {
        lastFrameRef.current = drawIdx;
        drawCover(frames[drawIdx]!);
        needsRedrawRef.current = false;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    // 6. Cleanup
    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [paths]);

    const [hasScrolled, setHasScrolled] = useState(false);


  // scroll detection for scroll indicator
useEffect(() => {
  const handleScroll = () => {
    setHasScrolled(window.scrollY > 5);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', handleScroll);
  };
}, []);

  return (
    <section ref={heroRef} data-hero-frames className="relative h-[400vh] w-full bg-black">
      
      {/* IMPORT PROJECTS PAGE FONTS */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Outfit:wght@300;400;500;600;700&display=swap');
      `}</style>

      <div className="sticky top-0 z-10 h-screen w-full overflow-hidden">
        <div ref={canvasWrapRef} className="absolute inset-0 will-change-transform">
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          {/* Vignette */}
          <div className="absolute inset-0 bg-linear-to-b from-black/10 via-black/20 to-black/40" />
        </div>

        {/* MAIN CONTENT */}
        <div className="relative z-10 flex h-full w-full items-center justify-end px-6 sm:px-12 md:px-20 lg:px-32">

          <div className="w-full max-w-140 text-left">

            <p className="mb-4 font-['Outfit',sans-serif] text-[15px] font-semibold uppercase tracking-[0.25em] text-[#c9a03d]">
              SKS GROUPS
            </p>

            <h1 className="mb-5 font-['Cormorant_Garamond',serif] text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-[#f0ebe3] sm:text-5xl md:text-6xl lg:text-[4.2rem]">
              WE BUILD WHAT
              <br />
              <span className="whitespace-nowrap font-light italic text-[#e2c06a]">
                OTHERS ONLY PLAN.
              </span>
            </h1>

            <p className=" md:mb-8 max-w-110 pl-2 font-['Outfit',sans-serif] text-sm font-light leading-[1.8] text-[#8a8279] sm:text-base">
  We take on challenging projects, solve complex problems,
  <br />
  and deliver work built around precision, safety, and results.
</p>

            {/* MAIN BUTTONS */}
            <div className="pointer-events-auto flex translate-y-8 flex-col gap-3 pl-1 sm:translate-y-0 sm:flex-row">

              <Link
                href="/projects"
                className="inline-flex h-12 items-center justify-center rounded-full bg-white px-7 text-[13px] font-semibold text-black transition-all duration-300 hover:scale-[1.03] hover:bg-white/90"
              >
                View Our Projects
              </Link>

              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 text-[13px] font-semibold text-white backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:bg-white/20"
              >
                Contact Us
              </Link>

            </div>
          </div>
        </div>

        {/* SCROLL INDICATOR */}
        <div
          className={`pointer-events-none absolute bottom-10 left-6 z-50 flex flex-col items-center gap-3 text-white/70 transition-all duration-700 ease-out sm:left-12 md:left-20 lg:left-32 ${
            hasScrolled
              ? 'translate-y-4 opacity-0'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <span className="text-[10px] font-medium uppercase tracking-[0.3em]">
            Scroll
          </span>

          <div className="h-16 w-px overflow-hidden bg-white/20">
            <div className="h-1/2 w-full animate-pulse bg-white" />
          </div>
        </div>

      </div>
    </section>
  );
}