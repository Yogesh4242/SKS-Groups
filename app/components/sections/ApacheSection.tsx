// app/components/ApacheGallery.tsx
'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import SplitType from 'split-type';

gsap.registerPlugin(ScrollTrigger);

/* ============================================================================
   ✦  CUSTOMIZATION DASHBOARD
============================================================================ */
const GALLERY_CONFIG = {
  canvasHeightRatio: 92,
  // Width (px) of the gallery on the big desktop screen the pixel `height`
  // values below were designed on (1920px screen => 1792px gallery).
  // Every pixel height is converted to a % of this canvas, so the whole
  // layout scales as one piece on any desktop width instead of the
  // pixel heights staying fixed while the widths shrink.
  designWidth: 1792,
  borderRadius: '16px',
  unifiedSplitGap: 6,
  hover: {
    durationMs: 900,
    ease: 'cubic-bezier(0.19, 1, 0.22, 1)',
    scale: 1.04,
  },
};

/* ============================================================================
   ✦  EDITABLE GALLERY BOXES (YOUR EXACT SIZES PRESERVED)
============================================================================ */
export interface GalleryBoxConfig {
  id: number;
  name: string;
  src: string;
  left: number;
  top: number;
  width: number;
  aspect: string;
  height?: number | string;
  z: number;
}

const DESIGN_HEIGHT = GALLERY_CONFIG.designWidth * (GALLERY_CONFIG.canvasHeightRatio / 100);

/** px heights (designed at designWidth) -> % of the canvas height */
const toBoxHeight = (h?: number | string) =>
  typeof h === 'number' ? `${(h / DESIGN_HEIGHT) * 100}%` : h;

const GALLERY_BOXES: GalleryBoxConfig[] = [
  // ── ROW 1 ──
  {
    id: 1,
    name: 'Apache residence',
    src: '/gallery/1.png',
    left: 1, top: 1, width: 20, height: 500, aspect: '3/4', z: 2,
  },
  {
    id: 2,
    name: 'Sowcarpet project',
    src: '/gallery/2.png',
    left: 24, top: 4, width: 15, aspect: '1/1', z: 3,
  },
  {
    id: 3,
    name: 'Nova villa',
    src: '/gallery/3.png',
    left: 42, top: 4, width: 20, height: 450, aspect: '2/3', z: 2,
  },
  {
    id: 4,
    name: 'Canteen project',
    src: '/gallery/4.png',
    left: 65, top: 1, width: 50, height: 400, aspect: '4/3', z: 4,
  },

  // ── ROW 2 ──
  {
    id: 5,
    name: 'Apache residence',
    src: '/gallery/5.png',
    left: -20, top: 41, width: 40, aspect: '3/2', z: 3,
  },
  {
    id: 6,
    name: 'Sowcarpet project',
    src: '/gallery/6.png',
    left: 22, top: 30, width: 18, height: 550, aspect: '2/3', z: 2,
  },
  {
    id: 7,
    name: 'Nova villa',
    src: '/gallery/7.png',
    left: 41, top: 35.6, width: 35, aspect: '4/2', z: 5,
  },
  {
    id: 8,
    name: 'Canteen project',
    src: '/gallery/8.png',
    left: 77, top: 30, width: 25, height: 600, aspect: '1/2', z: 3,
  },

  // ── ROW 3 ──
  {
    id: 9,
    name: 'Apache residence',
    src: '/gallery/9.png',
    left: -2, top: 72, width: 32, height: 400, aspect: '1/1', z: 2,
  },
  {
    id: 10,
    name: 'Sowcarpet project',
    src: '/gallery/10.png',
    left: 31, top: 76, width: 18, aspect: '1/1', z: 4,
  },
  {
    id: 11,
    name: 'Nova villa',
    src: '/gallery/11.png',
    left: 50, top: 67.6, width: 17, aspect: '9/16', z: 3,
  },
  {
    id: 12,
    name: 'Canteen project',
    src: '/gallery/12.png',
    left: 68, top: 69, width: 40, height: 420, aspect: '4/3', z: 2,
  },
];

/* ============================================================================
   ✦  AMBIENT GOLD DUST — precomputed particle data
============================================================================ */
const DUST = {
  count: 1000, minSize: 0.8, maxSize: 2.5, minAlpha: 0.03, maxAlpha: 0.22,
  hue: 38, hueVar: 8, sat: 70, light: 60, driftMax: 25, maxDPR: 1,
};

const DUST_PALETTE_SIZE = 5;
const dustPalette = Array.from({ length: DUST_PALETTE_SIZE }, (_, i) => {
  const h = DUST.hue - DUST.hueVar + (i / (DUST_PALETTE_SIZE - 1)) * DUST.hueVar * 2;
  return `hsl(${h}, ${DUST.sat}%, ${DUST.light}%)`;
});

const dX   = new Float32Array(DUST.count);
const dY   = new Float32Array(DUST.count);
const dSz  = new Float32Array(DUST.count);
const dA   = new Float32Array(DUST.count);
const dSpd = new Float32Array(DUST.count);
const dPh  = new Float32Array(DUST.count);
const dDr  = new Float32Array(DUST.count);
const dCol = new Uint8Array(DUST.count);

for (let i = 0; i < DUST.count; i++) {
  dX[i]   = Math.random();
  dY[i]   = Math.random();
  dSz[i]  = DUST.minSize + Math.random() * (DUST.maxSize - DUST.minSize);
  dA[i]   = DUST.minAlpha + Math.random() * (DUST.maxAlpha - DUST.minAlpha);
  dSpd[i] = 0.2 + Math.random() * 0.8;
  dPh[i]  = Math.random() * Math.PI * 2;
  dDr[i]  = 5 + Math.random() * DUST.driftMax;
  dCol[i] = Math.floor(Math.random() * DUST_PALETTE_SIZE);
}

/* ============================================================================
   ✦  COMPONENT
============================================================================ */
export default function ApacheGallery() {
  const sectionRef   = useRef<HTMLElement>(null);
  const wrapperRef   = useRef<HTMLDivElement>(null);
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  /* ── 1. Ambient Gold Dust Particles ── */
  useGSAP(() => {
    const section = sectionRef.current;
    const wrapper = wrapperRef.current;
    const canvas  = canvasRef.current;
    if (!section || !wrapper || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, DUST.maxDPR);
    let w = 0, h = 0, progress = 0;

    const layout = () => {
      w = wrapper.offsetWidth;
      h = wrapper.scrollHeight;
      canvas.width  = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width  = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      const scrollTop  = -wrapper.getBoundingClientRect().top;
      const viewTop    = scrollTop - 80;
      const viewBottom = scrollTop + window.innerHeight + 80;

      for (let i = 0; i < DUST.count; i++) {
        const rawY = ((dY[i] - progress * dSpd[i] * 0.6) % 1.2 + 1.2) % 1.2 - 0.1;
        const yPos = rawY * h;
        if (yPos < viewTop || yPos > viewBottom) continue;

        const xPos = dX[i] * w + Math.sin(progress * 5 + dPh[i]) * dDr[i];

        let alpha = dA[i];
        const normY = rawY;
        if (normY < 0.05) alpha *= normY / 0.05;
        else if (normY > 1.05) alpha *= Math.max(0, (1.1 - normY) / 0.05);
        if (alpha < 0.005) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = dustPalette[dCol[i]];
        const s = dSz[i];
        ctx.fillRect(xPos - s * 0.5, yPos - s * 0.5, s, s);
      }

      ctx.globalAlpha = 1;
    };

    layout();
    const ro = new ResizeObserver(() => { layout(); draw(); });
    ro.observe(wrapper);

    ScrollTrigger.create({
      trigger: wrapper,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => { progress = self.progress; draw(); },
    });
    draw();

    return () => ro.disconnect();
  }, { scope: sectionRef });

  /* ── 2. Two-Line Text Reveal, Scatter Entrance & Magnetic Repulsion ── */
  useGSAP(() => {
    const section = sectionRef.current;
    if (!section) return;

    const splits: SplitType[] = [];

    const textBlocks = gsap.utils.toArray<HTMLElement>('.dm-text-block', section);
    textBlocks.forEach((block) => {
      const eyebrow = block.querySelector('.dm-eyebrow');
      const lineEls = gsap.utils.toArray<HTMLElement>('.dm-heading-line', block);
      if (!lineEls.length) return;

      const wordsToAnimate: HTMLElement[] = [];
      lineEls.forEach((lineEl) => {
        const splitLine = new SplitType(lineEl, { types: 'words' });
        splits.push(splitLine);
        if (splitLine.words) {
          wordsToAnimate.push(...splitLine.words);
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: block,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });

      if (eyebrow) {
        tl.from(eyebrow, {
          y: 20,
          opacity: 0,
          filter: 'blur(8px)',
          duration: 1.0,
          ease: 'power3.out',
        });
      }

      tl.from(
        wordsToAnimate,
        {
          yPercent: 120,
          opacity: 0,
          filter: 'blur(10px)',
          duration: 1.35,
          stagger: 0.045,
          ease: 'power4.out',
        },
        eyebrow ? '-=0.75' : 0
      );
    });

    const imageBoxes = gsap.utils.toArray<HTMLElement>('.gallery-img-box', section);
    imageBoxes.forEach((box, i) => {
      gsap.from(box, {
        y: 50 + (i % 3) * 15,
        opacity: 0,
        scale: 0.94,
        filter: 'blur(8px)',
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: box,
          start: 'top 92%',
          toggleActions: 'play none none none',
        },
      });
    });

    const scatterContainer = containerRef.current;
    const boxAnimations = imageBoxes.map((box) => ({
      xTo: gsap.quickTo(box, 'x', { duration: 0.8, ease: 'power3.out' }),
      yTo: gsap.quickTo(box, 'y', { duration: 0.8, ease: 'power3.out' }),
      box,
    }));

    const handleMouseMove = (e: MouseEvent) => {
      if (window.innerWidth <= 1280) return;
      const { clientX, clientY } = e;
      const scale = (scatterContainer?.offsetWidth ?? GALLERY_CONFIG.designWidth) / GALLERY_CONFIG.designWidth;
      boxAnimations.forEach(({ xTo, yTo, box }) => {
        const rect = box.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxInf = 450 * scale;
        if (dist < maxInf && dist > 0) {
          const force = Math.pow((maxInf - dist) / maxInf, 2);
          xTo(-(dx / dist) * force * 22 * scale);
          yTo(-(dy / dist) * force * 22 * scale);
        } else {
          xTo(0);
          yTo(0);
        }
      });
    };

    const handleMouseLeave = () => {
      boxAnimations.forEach(({ xTo, yTo }) => {
        xTo(0);
        yTo(0);
      });
    };

    scatterContainer?.addEventListener('mousemove', handleMouseMove);
    scatterContainer?.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      scatterContainer?.removeEventListener('mousemove', handleMouseMove);
      scatterContainer?.removeEventListener('mouseleave', handleMouseLeave);
      splits.forEach((s) => s.revert());
    };
  }, { scope: sectionRef });

  /* ── Render Image Block (Used by both Desktop and Mobile/Tablet) ── */
  const renderImageBlock = (box: GalleryBoxConfig) => (
    <div
      key={box.id}
      data-box-id={box.id}
      className="gallery-img-box scatter-img-box group overflow-hidden bg-transparent cursor-pointer relative"
      style={{
        left: `${box.left}%`,
        top: `${box.top}%`,
        width: `${box.width}%`,
        aspectRatio: box.aspect, 
        height: toBoxHeight(box.height),
        zIndex: box.z,
        borderRadius: GALLERY_CONFIG.borderRadius,
        '--unified-gap': `${GALLERY_CONFIG.unifiedSplitGap}%`,
      } as React.CSSProperties}
    >
      {/* Top Half */}
      <div
        className="split-top absolute inset-0 z-10 overflow-hidden"
        style={{
          borderRadius: GALLERY_CONFIG.borderRadius,
          clipPath: 'inset(0 0 calc(50% - 1px) 0)',
          transition: `transform ${GALLERY_CONFIG.hover.durationMs}ms ${GALLERY_CONFIG.hover.ease}`,
          willChange: 'transform',
        }}
      >
        <div
          className="inner-scale-wrapper absolute inset-0"
          style={{
            transition: `transform ${GALLERY_CONFIG.hover.durationMs}ms ${GALLERY_CONFIG.hover.ease}`,
            willChange: 'transform',
          }}
        >
          <img
            src={box.src}
            alt={box.name}
            className="split-img absolute inset-0 w-full h-full object-cover transition-[filter]"
            style={{ transitionDuration: `${GALLERY_CONFIG.hover.durationMs}ms` }}
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-40" />
        <div
          className="shadow-depth pointer-events-none absolute bottom-0 left-0 w-full h-10 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity"
          style={{ transitionDuration: `${GALLERY_CONFIG.hover.durationMs}ms` }}
        />
      </div>

      {/* Bottom Half */}
      <div
        className="split-bottom absolute inset-0 z-10 overflow-hidden"
        style={{
          borderRadius: GALLERY_CONFIG.borderRadius,
          clipPath: 'inset(calc(50% - 1px) 0 0 0)',
          transition: `transform ${GALLERY_CONFIG.hover.durationMs}ms ${GALLERY_CONFIG.hover.ease}`,
          willChange: 'transform',
        }}
      >
        <div
          className="inner-scale-wrapper absolute inset-0"
          style={{
            transition: `transform ${GALLERY_CONFIG.hover.durationMs}ms ${GALLERY_CONFIG.hover.ease}`,
            willChange: 'transform',
          }}
        >
          <img
            src={box.src}
            alt={box.name}
            className="split-img absolute inset-0 w-full h-full object-cover transition-[filter]"
            style={{ transitionDuration: `${GALLERY_CONFIG.hover.durationMs}ms` }}
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent opacity-40" />
        <div
          className="shadow-depth pointer-events-none absolute top-0 left-0 w-full h-10 bg-gradient-to-b from-black/70 to-transparent opacity-0 transition-opacity"
          style={{ transitionDuration: `${GALLERY_CONFIG.hover.durationMs}ms` }}
        />
      </div>

      {/* Name shown in the gap when the image splits (desktop mouse only) */}
      <div className="gallery-name-label" aria-hidden="true">
        {box.name}
      </div>
    </div>
  );

  /* ── Render Mobile/Tablet Box (Image + Text Below) ── */
  const renderMobileBox = (box: GalleryBoxConfig) => (
    <div key={box.id} className="flex flex-col w-full gap-3 md:gap-4">
      {renderImageBlock(box)}
      <span className="text-[0.6rem] md:text-[0.7rem] tracking-[0.2em] uppercase text-[#8a8279] font-medium px-1">
        {box.name}
      </span>
    </div>
  );

  // Split the boxes into two columns for the mobile/tablet layout
  const leftColumnBoxes = GALLERY_BOXES.filter((_, i) => i % 2 === 0);
  const rightColumnBoxes = GALLERY_BOXES.filter((_, i) => i % 2 !== 0);

  /* ── RENDER ── */
  return (
    <section
      ref={sectionRef}
      id="apache-gallery"
      className="sks-apache relative z-40 w-full overflow-hidden bg-transparent pt-24 pb-16 font-['Outfit',sans-serif]"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Outfit:wght@300;400;500;600;700&display=swap');

        .dm-line-wrapper-4 {
          display: block;
          overflow: hidden;
          padding-bottom: 0.16em;
          margin-bottom: -0.16em;
        }

        .scatter-container {
          position: relative;
          width: 100%;
          aspect-ratio: 100 / ${GALLERY_CONFIG.canvasHeightRatio};
        }

        .scatter-img-box {
          position: absolute;
          border-radius: ${GALLERY_CONFIG.borderRadius};
          transform: translateZ(0);
        }

        .gallery-img-box { -webkit-tap-highlight-color: transparent; }

        /* Project name shown in the gap while the image is split */
        .gallery-name-label {
          position: absolute;
          left: 0; right: 0; top: 50%;
          transform: translateY(-50%);
          z-index: 20;
          padding: 0 8px;
          text-align: center;
          white-space: nowrap;
          text-transform: uppercase;
          font-family: 'Outfit', sans-serif;
          font-weight: 500;
          letter-spacing: 0.25em;
          font-size: clamp(0.55rem, 0.75vw, 0.78rem);
          line-height: 1;
          color: #e2c06a;
          opacity: 0;
          pointer-events: none;
          transition: opacity ${GALLERY_CONFIG.hover.durationMs * 0.6}ms ease 0ms;
        }

        /* ── Uniform Hover Split ──
           Only for a real mouse on desktop (>1280px). Touch devices
           (phones, tablets, iPad Pro) never split or react on tap. */
        @media (hover: hover) and (pointer: fine) and (min-width: 1281px) {
          .group:hover .split-top    { transform: translateY(calc(var(--unified-gap) * -1)); }
          .group:hover .split-bottom { transform: translateY(var(--unified-gap)); }
          .group:hover .shadow-depth { opacity: 1; }
          .group:hover .inner-scale-wrapper { transform: scale(${GALLERY_CONFIG.hover.scale}); }
          .group:hover .split-img {
            filter: brightness(1.06) contrast(1.04);
          }
          .group:hover .gallery-name-label {
            opacity: 1;
            transition-delay: 180ms;
          }
        }

        /* ── Mobile & Tablet Fallback (Up to 1280px) ── */
        @media (max-width: 1280px) {
          .scatter-container {
            display: none !important; /* Hide desktop absolute layout */
          }

          .scatter-img-box {
            position: relative !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important; 
            height: auto !important; 
            border-radius: 0 !important; /* Sharp ends */
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            margin: 0 !important;
          }

          .split-top, .split-bottom {
            border-radius: 0 !important; /* Sharp inner ends */
          }

          /* Name is already printed under each image on mobile/tablet */
          .gallery-name-label { display: none !important; }
          .gallery-img-box { cursor: default !important; }
        }
      `}</style>

      <div
        ref={wrapperRef}
        className="relative z-10 mx-auto w-full max-w-[120rem] flex flex-col px-4 md:px-12 xl:px-16"
      >
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute top-0 left-0"
          style={{ zIndex: 5 }}
          aria-hidden="true"
        />

        {/* ── Cinematic Header ── */}
        <div className="dm-text-block relative z-40 w-full mb-12 md:mb-28 font-['Outfit',sans-serif] px-2 md:px-0">
          <div className="dm-eyebrow mb-[clamp(16px,2.5vw,36px)] flex items-center gap-3">
            <span aria-hidden="true" className="h-[1px] w-[30px] bg-[#c9a03d]" />
            <span className="text-[0.6rem] font-medium uppercase tracking-[0.25em] text-[#c9a03d]">
              Apache Residence
            </span>
          </div>

          <h2 className="dm-heading4 flex flex-col items-start font-['Cormorant_Garamond',serif] text-[clamp(2.2rem,4.8vw,5.2rem)] leading-[1.06] tracking-[-0.025em]">
            <span className="dm-line-wrapper-4">
              <span className="dm-heading-line block whitespace-nowrap font-semibold text-[#f0ebe3]">
                Designed with intention.
              </span>
            </span>

            <span className="dm-line-wrapper-4 mt-1">
              <span className="dm-heading-line block whitespace-nowrap font-light italic text-[#e2c06a]">
                Built without compromise.
              </span>
            </span>
          </h2>
        </div>

        {/* ── DESKTOP GALLERY (Absolute Positioned, 1280px+) ── */}
        <div ref={containerRef} className="hidden xl:block scatter-container relative z-40 w-full">
          {GALLERY_BOXES.map(renderImageBlock)}
        </div>

        {/* ── MOBILE & TABLET GALLERY (Masonry Zigzag Columns) ── */}
        <div className="xl:hidden flex gap-10 md:gap-16 w-full mt-8 relative z-40 px-2 md:px-4">
          {/* Left Column */}
          <div className="flex flex-col gap-12 md:gap-20 w-1/2">
            {leftColumnBoxes.map(renderMobileBox)}
          </div>
          {/* Right Column (Offset to create zigzag) */}
          <div className="flex flex-col gap-12 md:gap-20 w-1/2 mt-32 md:mt-48">
            {rightColumnBoxes.map(renderMobileBox)}
          </div>
        </div>
      </div>
    </section>
  );
}