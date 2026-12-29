'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useLenis } from 'lenis/react';
import Snap from 'lenis/snap';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Desktop Lenis snap configuration — unchanged
const SNAP_AT: 'start' | 'end' | 'services-start' = 'start';
const SNAP_OFFSET = 0;
const SNAP_ZONE = '60%';
const SNAP_DURATION = 1.1;
const PAUSE_MS = 450;

// Desktop positioning — intentionally unchanged
const ABOUT_IMAGE_POSITION = { x: '88px', y: '48px' };
const ABOUT_BOTTOM_TEXT_POSITION = { x: '-45px', y: '5px' };

// Breakpoints:
// Mobile:  <= 739px (all phones)
// Tablet:  740px – 1050px (iPad Mini 744/768px up to iPad Pro 13" 1032px)
// Desktop: >= 1051px (unchanged original layout)
const DESKTOP_MQ = '(min-width: 1051px)';
const TABLET_MQ = '(min-width: 740px) and (max-width: 1050px)';
const MOBILE_MQ = '(max-width: 739px)';

const SERVICES = [
  {
    title: 'Architecture & Design',
    description:
      'Translating visionary concepts into meticulously crafted spaces that reflect your unique lifestyle.',
    imageUrl: '/services/theme-new/Architecture.png',
    // Burnished bronze & warm honey ambient highlight (reference match)
    cardBase:
      'linear-gradient(122deg, #2b1e12 0%, #4b3520 46%, #6e4e2c 84%, #3c2917 100%)',
    glowPrimary: 'rgba(218, 172, 96, 0.34)',
    glowSecondary: 'rgba(164, 114, 54, 0.22)',
    glowPos: '86% 14%',
    glowPosAlt: '18% 88%',
  },
  {
    title: 'Turnkey Construction',
    description:
      'Delivering seamless, end-to-end execution where flawless craftsmanship meets unyielding structural integrity.',
    imageUrl: '/services/theme-new/Turnkey Construction.png',
    // Deep antique brass & amber umber
    cardBase:
      'linear-gradient(128deg, #241910 0%, #45311c 48%, #654726 86%, #312113 100%)',
    glowPrimary: 'rgba(206, 156, 74, 0.32)',
    glowSecondary: 'rgba(148, 98, 44, 0.2)',
    glowPos: '78% 24%',
    glowPosAlt: '24% 82%',
  },
  {
    title: 'Demolition',
    description:
      'Paving the way for new beginnings through safe, systematic, and precision-driven site clearance.',
    imageUrl: '/services/theme-new/demolition.png',
    // Smoked espresso bronze & muted copper-gold
    cardBase:
      'linear-gradient(118deg, #1f160f 0%, #3d2b1b 50%, #5a3e23 88%, #2a1d12 100%)',
    glowPrimary: 'rgba(196, 144, 72, 0.28)',
    glowSecondary: 'rgba(138, 86, 40, 0.22)',
    glowPos: '88% 30%',
    glowPosAlt: '14% 76%',
  },
  {
    title: 'Renovation & Interiors',
    description:
      'Breathing new life into existing spaces with refined aesthetics, intelligent layouts, and bespoke detailing.',
    imageUrl: '/services/theme-new/Renovation.png',
    // Warm champagne ochre & soft gilded sheen
    cardBase:
      'linear-gradient(124deg, #2e2114 0%, #523b23 45%, #755530 85%, #3e2c19 100%)',
    glowPrimary: 'rgba(228, 186, 108, 0.34)',
    glowSecondary: 'rgba(176, 126, 62, 0.2)',
    glowPos: '82% 18%',
    glowPosAlt: '22% 90%',
  },
  {
    title: 'Project Handover',
    description:
      'Ensuring flawless completion with rigorous quality checks, delivering your space perfectly ready for its new chapter.',
    imageUrl: '/services/theme-new/project-Handover.png',
    // Rich imperial bronze & luminous gold highlight
    cardBase:
      'linear-gradient(120deg, #271b10 0%, #4a351e 48%, #70502b 86%, #342414 100%)',
    glowPrimary: 'rgba(226, 192, 106, 0.36)',
    glowSecondary: 'rgba(168, 118, 56, 0.22)',
    glowPos: '84% 16%',
    glowPosAlt: '20% 84%',
  },
];

// Subtle SVG micro-grain texture
const sksTexture = `url("data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="5" seed="11" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#noise)" opacity="1" />
  </svg>
`)}")`;

export default function AboutServicesSection() {
  const unifiedRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);
  const tabletCounterRef = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();

  // 1. Desktop-only Lenis snapping (mobile & tablet scroll naturally)
  useEffect(() => {
    const aboutEl = aboutRef.current;
    const servicesEl = servicesRef.current;
    if (!lenis || !aboutEl) return;

    const desktopQuery = window.matchMedia(DESKTOP_MQ);

    let snap: Snap | null = null;
    let removePoint: (() => void) | null = null;
    let pauseTimer: ReturnType<typeof setTimeout> | undefined;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    let observer: ResizeObserver | null = null;

    const place = () => {
      if (!snap) return;

      const host: HTMLElement =
        aboutEl.parentElement?.classList.contains('pin-spacer')
          ? aboutEl.parentElement
          : aboutEl;

      const rect = host.getBoundingClientRect();
      const topAbs = rect.top + window.scrollY;
      const bottomAbs = rect.bottom + window.scrollY;

      let value: number;

      if (SNAP_AT === 'start') {
        value = topAbs;
      } else {
        value = bottomAbs - window.innerHeight;
        if (SNAP_AT === 'services-start' && servicesEl) {
          value += servicesEl.offsetHeight;
        }
      }

      removePoint?.();
      removePoint = snap.add(Math.max(0, Math.round(value + SNAP_OFFSET)));
    };

    const cleanup = () => {
      clearTimeout(pauseTimer);

      if (snap) {
        ScrollTrigger.removeEventListener('refreshInit', place);
        ScrollTrigger.removeEventListener('refresh', place);
      }

      observer?.disconnect();
      observer = null;

      removePoint?.();
      removePoint = null;

      snap?.destroy();
      snap = null;

      lenis.start();
    };

    const setup = () => {
      cleanup();
      if (!desktopQuery.matches) return;

      snap = new Snap(lenis, {
        type: 'lock',
        distanceThreshold: SNAP_ZONE,
        debounce: 0,
        duration: SNAP_DURATION,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
        onSnapComplete: () => {
          if (PAUSE_MS <= 0) return;
          lenis.stop();
          pauseTimer = setTimeout(() => {
            lenis.start();
          }, PAUSE_MS);
        },
      });

      ScrollTrigger.addEventListener('refreshInit', place);
      ScrollTrigger.addEventListener('refresh', place);

      observer = new ResizeObserver(place);
      observer.observe(document.body);

      place();
    };

    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setup();
        ScrollTrigger.refresh(true);
      }, 300);
    };

    setup();

    desktopQuery.addEventListener('change', setup);
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      clearTimeout(resizeTimer);
      desktopQuery.removeEventListener('change', setup);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      cleanup();
    };
  }, [lenis]);

  // 2. Breakpoint-isolated GSAP ScrollTrigger card stacking
  useGSAP(
    () => {
      const aboutEl = aboutRef.current;
      const servicesEl = servicesRef.current;
      if (!aboutEl || !servicesEl) return;

      const cards = cardsRef.current.filter(
        (c): c is HTMLElement => c !== null
      );
      if (cards.length < 2) return;

      ScrollTrigger.config({ ignoreMobileResize: true });

      const mm = gsap.matchMedia();

      // A. DESKTOP (>= 1051px) — Original dual-pin behavior unchanged
      mm.add(DESKTOP_MQ, () => {
        gsap.set(cards, { yPercent: 0, scale: 1, opacity: 1 });
        gsap.set(cards.slice(1), { yPercent: 100 });

        const startStr = () =>
          `top ${window.innerHeight - servicesEl.offsetHeight}px`;
        const endStr = () => `+=${(cards.length - 1) * window.innerHeight}`;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: servicesEl,
            start: startStr,
            end: endStr,
            pin: true,
            scrub: 1,
            pinSpacing: true,
            invalidateOnRefresh: true,
          },
        });

        cards.slice(1).forEach((card) => {
          timeline.to(card, { yPercent: 0, duration: 1, ease: 'none' });
        });

        ScrollTrigger.create({
          trigger: servicesEl,
          start: startStr,
          end: endStr,
          pin: aboutEl,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      });

      // B. TABLET (740px–1050px) — Unified opaque card stack across all iPads
      mm.add(TABLET_MQ, () => {
        gsap.set(cards, { yPercent: 0, scale: 1, opacity: 1 });
        gsap.set(cards.slice(1), { yPercent: 100 });

        if (tabletCounterRef.current) {
          tabletCounterRef.current.textContent = '01';
        }

        const totalSteps = cards.length - 1;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: servicesEl,
            start: 'top top',
            end: () => `+=${totalSteps * Math.round(window.innerHeight * 0.85)}`,
            pin: true,
            scrub: 0.65,
            pinSpacing: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (!tabletCounterRef.current) return;
              const activeIndex = Math.min(
                cards.length,
                Math.max(1, Math.round(self.progress * totalSteps) + 1)
              );
              tabletCounterRef.current.textContent = String(activeIndex).padStart(
                2,
                '0'
              );
            },
          },
        });

        // Clean 100% opaque slide-up (zero ghosting / bleed-through)
        cards.slice(1).forEach((card) => {
          timeline.to(card, { yPercent: 0, duration: 1, ease: 'none' });
        });
      });

      // C. MOBILE (<= 739px) — Pinned full-bleed 100svh stacking stage
      mm.add(MOBILE_MQ, () => {
        gsap.set(cards, { yPercent: 0, scale: 1, opacity: 1 });
        gsap.set(cards.slice(1), { yPercent: 100 });

        const totalSteps = cards.length - 1;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: servicesEl,
            start: 'top top',
            end: () => `+=${totalSteps * Math.round(window.innerHeight * 0.78)}`,
            pin: true,
            scrub: 0.5,
            pinSpacing: true,
            invalidateOnRefresh: true,
          },
        });

        cards.slice(1).forEach((card) => {
          timeline.to(card, { yPercent: 0, duration: 1, ease: 'none' });
        });
      });

      return () => mm.revert();
    },
    { scope: unifiedRef, dependencies: [] }
  );

  return (
    <section
      ref={unifiedRef}
      aria-labelledby="about-heading"
      className="sks-unified-section relative isolate w-full bg-transparent"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Outfit:wght@300;400;500;600;700&display=swap');

        @keyframes sksAmbientGlow {
          0% {
            transform: translate3d(-1.5%, -1%, 0) scale(1);
            opacity: 0.85;
          }
          50% {
            transform: translate3d(1.5%, 1.5%, 0) scale(1.06);
            opacity: 1;
          }
          100% {
            transform: translate3d(-1%, 1%, 0) scale(1.02);
            opacity: 0.88;
          }
        }

        /* ========================================================
           DESKTOP (>= 1051px) — ORIGINAL LAYOUT + DYNAMIC GOLD THEME
           ======================================================== */

        .sks-about-section {
          position: relative;
          width: 100%;
        }

        .about-image-wrap {
          display: flex;
          transform: translate(var(--about-img-x), var(--about-img-y));
        }

        .about-desktop-statement {
          display: flex;
          transform: translate(var(--about-txt-x), var(--about-txt-y));
        }

        .services-responsive-header,
        .sks-tablet-topbar,
        .sks-tablet-meta-col {
          display: none;
        }

        .sks-services-section {
          --text-primary: #f4eee3;
          --text-secondary: #cbbda6;
          --text-muted: #8a7a62;
          --gold: #c9a03d;
          --gold-light: #e2c06a;

          position: relative;
          width: 100%;
          height: 70vh;
          overflow: hidden;
          background: #1a130b;
          color: var(--text-primary);
        }

        .sks-card-viewport {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          isolation: isolate;
          z-index: 10;
        }

        .sks-card {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: stretch;
          background: var(--card-base);
        //   border-top: 1px solid rgba(226, 192, 106, 0.42);
        //   box-shadow: inset 0 1px 0 rgba(255, 232, 180, 0.14);
          overflow: hidden;
          isolation: isolate;
          will-change: transform;
          transform: translateZ(0);
          backface-visibility: hidden;
        }

        /* Layer 1: Subtle warm tactile film grain */
        .sks-card::before {
          content: "";
          position: absolute;
          inset: 0;
          background-color: transparent;
          background-image: var(--sks-grain);
          background-repeat: repeat;
          background-size: 140px 140px;
          mix-blend-mode: overlay;
          opacity: 0.08;
          pointer-events: none;
          z-index: 1;
        }

        /* Layer 2: Dynamic drifting ambient gold lighting */
        .sks-card::after {
          content: "";
          position: absolute;
          inset: -12%;
          background:
            radial-gradient(
              58% 72% at var(--card-glow-pos, 85% 15%),
              var(--card-glow-primary, rgba(218, 172, 96, 0.34)) 0%,
              rgba(164, 114, 54, 0.1) 42%,
              transparent 72%
            ),
            radial-gradient(
              52% 65% at var(--card-glow-pos-alt, 18% 88%),
              var(--card-glow-secondary, rgba(164, 114, 54, 0.22)) 0%,
              transparent 68%
            ),
            radial-gradient(
              95% 95% at 50% 50%,
              transparent 48%,
              rgba(15, 10, 5, 0.42) 100%
            );
          pointer-events: none;
          z-index: 0;
          will-change: transform, opacity;
          animation: sksAmbientGlow 14s ease-in-out infinite alternate;
        }

        .sks-card:nth-child(1) { z-index: 1; }
        .sks-card:nth-child(2) { z-index: 2; }
        .sks-card:nth-child(3) { z-index: 3; }
        .sks-card:nth-child(4) { z-index: 4; }
        .sks-card:nth-child(5) { z-index: 5; }

        .sks-card-inner {
          width: 100%;
          height: 100%;
          position: relative;
          z-index: 2;
        }

        .sks-container {
          width: 100%;
          height: 100%;
          max-width: 100%;
          margin: 0;
          padding-left: 0;
          padding-right: clamp(24px, 5vw, 80px);
        }

        .sks-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.9fr);
          align-items: stretch;
          gap: clamp(30px, 4vw, 70px);
          width: 100%;
          height: 100%;
        }

        .sks-image-col {
          position: relative;
          width: 100%;
          height: 100%;
          background: #14100b;
          overflow: hidden;
          box-shadow: 12px 0 36px rgba(10, 7, 3, 0.32);
        }

        .sks-image-col img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .sks-card:hover .sks-image-col img {
          transform: scale(1.0);
        }

        .sks-text-col {
          display: flex;
          flex-direction: column;
          justify-content: center;
          max-width: 570px;
          padding-right: clamp(0px, 2vw, 35px);
          position: relative;
        }

        .sks-text-wrapper {
          position: relative;
          margin-bottom: 110px;
          display: flex;
          flex-direction: column;
          gap: 18px;
          z-index: 2;
        }

        .sks-service-label {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 0;
          font-family: 'Outfit', sans-serif;
          font-size: 0.75rem;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.26em;
          color: #e2c06a;
        }

        .sks-service-label::before {
          content: "";
          display: block;
          width: 40px;
          height: 1px;
          background: linear-gradient(90deg, #e2c06a, rgba(226, 192, 106, 0.35));
        }

        .sks-content-desc {
          margin: 0;
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2.4rem, 4vw, 3.2rem);
          font-weight: 500;
          line-height: 1.12;
          letter-spacing: -0.025em;
          color: #f4eee3;
          max-width: 1200px;
          text-shadow: 0 2px 24px rgba(18, 12, 5, 0.28);
        }

        .project-ghost-num {
          position: absolute;
          top: -120px;
          right: -20px;
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(120px, 18vw, 220px);
          font-weight: 700;
          color: transparent;
          -webkit-text-stroke: 1px rgba(226, 192, 106, 0.16);
          line-height: 1;
          z-index: 0;
          pointer-events: none;
          user-select: none;
        }

        /* ========================================================
           ALL TABLETS (740px – 1050px)
           Covers iPad Mini (744/768px) through iPad Pro 13" (1032px)
           with one consistent, uncropped editorial layout
           ======================================================== */

        @media (min-width: 740px) and (max-width: 1050px) {
          /* --- About Tablet --- */
          .sks-about-section {
            background: #131313;
          }

          .about-top-fade {
            height: 7.5rem;
            margin-top: -7.5rem;
          }

          .about-shell {
            padding-left: clamp(32px, 5vw, 56px);
            padding-right: clamp(32px, 5vw, 56px);
          }

          .about-grid {
            display: grid;
            grid-template-columns: 0.9fr 1.1fr;
            grid-template-rows: auto;
            column-gap: clamp(24px, 3.2vw, 36px);
            row-gap: 0;
            align-items: end;
            min-height: clamp(560px, 72svh, 800px);
          }

          .about-copy {
            grid-column: 1;
            grid-row: 1;
            align-self: center;
            padding-top: 96px;
            padding-bottom: 56px;
            max-width: 100%;
          }

          .about-eyebrow {
            margin-bottom: 22px;
            gap: 12px;
          }

          .about-eyebrow-line {
            width: 36px;
            height: 2px;
          }

          .about-eyebrow-text {
            font-size: 0.72rem;
            letter-spacing: 0.38em;
          }

          .about-heading {
            font-size: clamp(2.35rem, 4.5vw, 3.65rem);
            line-height: 1.02;
            letter-spacing: -0.025em;
          }

          .about-description {
            margin-top: 20px;
            max-width: 34ch;
            font-size: clamp(0.86rem, 1.35vw, 1rem);
            line-height: 1.8;
          }

          .about-image-wrap {
            grid-column: 2;
            grid-row: 1;
            align-self: end;
            justify-content: flex-end;
            width: 100%;
            height: auto;
            padding-top: 64px;
            transform: none !important;
          }

          .about-image-wrap img {
            width: 100%;
            max-width: 560px;
            height: auto;
            object-fit: contain;
            object-position: bottom right;
          }

          .about-desktop-statement {
            display: none !important;
          }

          .about-divider {
            height: 1px;
            width: 100%;
            background: rgba(240, 235, 227, 0.24);
          }

          /* --- Services Tablet (Consistent iPad Mini -> iPad Pro 13") --- */
          .sks-services-section {
            height: 100svh;
            display: flex;
            flex-direction: column;
            background: #131313;
            overflow: hidden;
          }

          /* Generous header clearing the floating pill navbar, bigger title */
          .services-responsive-header {
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            gap: 28px;
            flex-shrink: 0;
            padding: clamp(92px, 10.5svh, 124px) clamp(32px, 5vw, 56px)
              clamp(24px, 3svh, 36px);
            background: #131313;
            // border-bottom: 1px solid rgba(226, 192, 106, 0.22);
          }

          .services-responsive-title {
            margin: 0;
            max-width: 78%;
            font-family: 'Cormorant Garamond', serif;
            font-size: clamp(2.55rem, 4.8vw, 3.65rem);
            font-weight: 600;
            line-height: 1.03;
            letter-spacing: -0.025em;
            color: #f0ebe3;
          }

          .services-tablet-counter {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 6px;
            flex-shrink: 0;
            padding-bottom: 4px;
          }

          .services-tablet-counter-label {
            font-family: 'Outfit', sans-serif;
            font-size: 0.66rem;
            font-weight: 400;
            text-transform: uppercase;
            letter-spacing: 0.34em;
            color: #c9a03d;
          }

          .services-tablet-counter-value {
            display: flex;
            align-items: baseline;
            gap: 6px;
            font-family: 'Cormorant Garamond', serif;
            line-height: 1;
          }

          .services-tablet-counter-current {
            font-size: clamp(2.1rem, 3.4vw, 2.7rem);
            font-weight: 600;
            color: #f0ebe3;
          }

          .services-tablet-counter-total {
            font-family: 'Outfit', sans-serif;
            font-size: 0.82rem;
            font-weight: 300;
            letter-spacing: 0.16em;
            color: #8a8279;
          }

          .sks-card-viewport {
            position: relative;
            inset: auto;
            flex: 1;
            width: 100%;
            height: auto;
            min-height: 0;
            overflow: hidden;
          }

          .sks-card {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            background: var(--card-base);
            // border-top: 1px solid rgba(226, 192, 106, 0.44);
            isolation: isolate;
          }

          .sks-container {
            padding: 0;
          }

          .sks-grid {
            display: flex;
            flex-direction: column;
            gap: 0;
            width: 100%;
            height: 100%;
          }

          /* Unique Tablet Top Editorial Bar */
          .sks-tablet-topbar {
            display: flex;
            align-items: center;
            gap: 18px;
            flex-shrink: 0;
            padding: clamp(14px, 1.8svh, 22px) clamp(32px, 5vw, 56px);
          }

          .sks-tablet-index {
            font-family: 'Cormorant Garamond', serif;
            font-size: clamp(1.55rem, 2.4vw, 2rem);
            font-weight: 600;
            line-height: 1;
            color: #e2c06a;
          }

          .sks-tablet-rule {
            flex: 1;
            height: 1px;
            background: linear-gradient(
              90deg,
              rgba(226, 192, 106, 0.42),
              rgba(240, 235, 227, 0.14)
            );
          }

          .sks-tablet-tag {
            font-family: 'Outfit', sans-serif;
            font-size: 0.72rem;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.28em;
            color: #f4eee3;
          }

          /* FULL-IMAGE UNCROPPED CONTAINER (100% visible on every tablet) */
          .sks-image-col {
            flex: 0 0 auto;
            width: 100%;
            height: auto;
            max-height: 60%;
            background: #14100b;
            // border-top: 1px solid rgba(226, 192, 106, 0.2);
            // border-bottom: 1px solid rgba(226, 192, 106, 0.2);
            // box-shadow: 0 12px 32px rgba(10, 7, 3, 0.28);
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }

          .sks-image-col img {
            width: 100%;
            height: auto;
            max-height: 100%;
            object-fit: contain;
            object-position: center center;
          }

          /* Unique Tablet 2-Column Editorial Footer (always visible below image) */
          .sks-text-col {
            flex: 1;
            min-height: 0;
            max-width: none;
            width: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: clamp(20px, 2.6svh, 36px) clamp(32px, 5vw, 56px)
              clamp(28px, 3.6svh, 48px);
          }

          .sks-text-wrapper {
            margin-bottom: 0;
            display: grid;
            grid-template-columns: clamp(135px, 19vw, 185px) minmax(0, 1fr);
            align-items: start;
            gap: clamp(20px, 3vw, 32px);
          }

          .sks-tablet-meta-col {
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding-top: 6px;
          }

          .sks-tablet-meta-bar {
            width: 34px;
            height: 2px;
            background: #e2c06a;
          }

          .sks-tablet-meta-kicker {
            font-family: 'Outfit', sans-serif;
            font-size: 0.68rem;
            font-weight: 400;
            text-transform: uppercase;
            letter-spacing: 0.28em;
            color: #e2c06a;
          }

          .sks-service-label {
            display: none;
          }

          .sks-content-desc {
            font-size: clamp(1.45rem, 2.5vw, 2.05rem);
            font-weight: 500;
            line-height: 1.2;
            letter-spacing: -0.02em;
            color: #f4eee3;
            max-width: 100%;
          }

          .project-ghost-num {
            top: -16px;
            right: 0;
            font-size: clamp(82px, 10vw, 114px);
            -webkit-text-stroke: 1px rgba(226, 192, 106, 0.18);
          }
        }

        /* ========================================================
           MOBILE (<= 739px)
           About: Matches iPhone reference mockups
           Services: 37svh big header + uncropped full-bleed image +
                     compact text band below (zero side padding)
           ======================================================== */

        @media (max-width: 739px) {
          /* --- About Mobile --- */
          .sks-about-section {
            background: #131313;
            overflow: hidden;
            width: 100%;
          }

          .about-top-fade {
            height: 5.5rem;
            margin-top: -5.5rem;
          }

          .about-shell {
            width: 100%;
            padding-left: 24px;
            padding-right: 24px;
          }

          .about-grid {
            display: flex;
            flex-direction: column;
            gap: 0;
            min-height: auto;
            width: 100%;
          }

          .about-copy {
            order: 1;
            width: 100%;
            max-width: 100%;
            padding-top: 64px;
          }

          .about-eyebrow {
            margin-bottom: 20px;
            gap: 11px;
          }

          .about-eyebrow-line {
            width: 28px;
            height: 2px;
          }

          .about-eyebrow-text {
            font-size: 0.64rem;
            letter-spacing: 0.36em;
          }

          .about-heading {
            font-size: clamp(2.15rem, 8.2vw, 2.75rem);
            line-height: 1.04;
            letter-spacing: -0.02em;
          }

          .about-description {
            max-width: 36ch;
            margin-top: 18px;
            font-size: clamp(0.78rem, 3.2vw, 0.86rem);
            line-height: 1.78;
            color: #8a8279;
          }

          .about-image-wrap {
            order: 2;
            display: flex;
            position: relative;
            justify-content: center;
            align-items: flex-end;
            width: calc(100% + 32px);
            margin-left: -16px;
            margin-top: 38px;
            margin-bottom: 0;
            height: auto;
            transform: none !important;
          }

          .about-image-wrap img {
            display: block;
            width: 100%;
            height: auto;
            max-width: 100%;
            object-fit: contain;
            object-position: bottom center;
            user-select: none;
            pointer-events: none;
          }

          .about-desktop-statement {
            display: none !important;
          }

          .about-divider {
            margin-top: 0;
            height: 1px;
            width: calc(100% + 48px);
            margin-left: -24px;
            background: rgba(240, 235, 227, 0.24);
          }

          /* --- Services Mobile --- */
          .sks-services-section {
            height: 100svh;
            display: flex;
            flex-direction: column;
            background: #131313;
            overflow: hidden;
          }

          /* Header consumes ~37% of the screen with a much larger title */
          .services-responsive-header {
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            flex: 0 0 37svh;
            width: 100%;
            padding: 72px 24px 75px;
            background: #131313;
          }

          .services-tablet-counter {
            display: none;
          }

          .services-responsive-title {
            margin: 0;
            max-width: 100%;
            font-family: 'Cormorant Garamond', serif;
            font-size: clamp(2.2rem, 9vw, 3rem);
            font-weight: 600;
            line-height: 1.04;
            letter-spacing: -0.025em;
            color: #f0ebe3;
          }

          /* Remaining ~63% of the screen: edge-to-edge card stack */
          .sks-card-viewport {
            position: relative;
            inset: auto;
            flex: 1;
            width: 100%;
            height: auto;
            min-height: 0;
            padding: 0;
            overflow: hidden;
          }

          .sks-card {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            background: var(--card-base);
            border-left: 0;
            border-right: 0;
            // border-top: 1px solid rgba(226, 192, 106, 0.48);
            isolation: isolate;
          }

          .sks-container {
            width: 100%;
            height: 100%;
            padding: 0;
          }

          .sks-grid {
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 0;
            width: 100%;
            height: 100%;
          }

          /* FULL-WIDTH UNCROPPED LANDSCAPE IMAGE (~28–33% of total screen) */
          .sks-image-col {
            flex: 0 0 auto;
            width: 100%;
            height: auto;
            max-height: 56%;
            background: #14100b;
            box-shadow: 0 10px 26px rgba(10, 7, 3, 0.34);
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }

          .sks-image-col img {
            width: 100%;
            height: auto;
            max-height: 100%;
            object-fit: contain;
            object-position: center center;
          }

          /* COMPACT TEXT BAND BELOW (~26–32% of total screen) */
          .sks-text-col {
            flex: 1;
            min-height: 0;
            width: 100%;
            max-width: none;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 18px 24px 36px;
          }

          .sks-text-wrapper {
            margin-bottom: 0;
            gap: 10px;
          }

          .sks-service-label {
            font-size: 0.64rem;
            gap: 11px;
            letter-spacing: 0.22em;
            color: #e2c06a;
          }

          .sks-service-label::before {
            width: 24px;
            background: linear-gradient(90deg, #e2c06a, rgba(226, 192, 106, 0.35));
          }

          .sks-content-desc {
            font-size: clamp(1.18rem, 4.6vw, 1.48rem);
            line-height: 1.24;
            letter-spacing: -0.02em;
            color: #f4eee3;
            max-width: 100%;
          }

          .project-ghost-num {
            top: -26px;
            right: 0;
            font-size: 68px;
            -webkit-text-stroke: 1px rgba(226, 192, 106, 0.16);
          }
        }

        /* ========================================================
           SMALL PHONES (<= 380px)
           ======================================================== */

        @media (max-width: 380px) {
          .about-shell {
            padding-left: 20px;
            padding-right: 20px;
          }

          .about-copy {
            padding-top: 52px;
          }

          .about-heading {
            font-size: 2rem;
          }

          .about-description {
            font-size: 0.76rem;
          }

          .about-image-wrap {
            width: calc(100% + 28px);
            margin-left: -14px;
            margin-top: 30px;
          }

          .about-divider {
            width: calc(100% + 40px);
            margin-left: -20px;
          }

          .services-responsive-header {
            flex: 0 0 36svh;
            padding: 64px 20px 22px;
          }

          .services-responsive-title {
            font-size: 2rem;
          }

          .sks-text-col {
            padding: 14px 20px 30px;
          }

          .sks-content-desc {
            font-size: 1.12rem;
          }

          .project-ghost-num {
            font-size: 58px;
            top: -20px;
          }
        }

        /* ========================================================
           REDUCED MOTION
           ======================================================== */

        @media (prefers-reduced-motion: reduce) {
          .about-image-wrap img,
          .sks-image-col img {
            transition: none !important;
          }

          .sks-card::after {
            animation: none !important;
          }
        }
      `}</style>

      {/* ============================================================
          PART 1: ABOUT BLOCK (visibly Section 1)
          ============================================================ */}
      <div
        ref={aboutRef}
        id="about"
        className="sks-about-section relative isolate w-full overflow-hidden bg-transparent"
      >
        {/* Top background transition */}
        <div
          aria-hidden="true"
          className="about-top-fade pointer-events-none relative z-20 min-[1051px]:-mt-72 min-[1051px]:h-72 w-full bg-linear-to-b from-transparent via-[#131313]/60 to-[#131313]"
        />

        {/* Main About wrapper */}
        <div className="about-shell relative z-30 mx-auto w-full max-w-[1700px] min-[1051px]:px-[clamp(24px,5vw,80px)] 2xl:max-w-[1800px] min-[1920px]:max-w-[2000px]">
          <div className="about-grid min-[1051px]:grid min-[1051px]:min-h-svh min-[1051px]:grid-cols-[0.9fr_1.1fr] min-[1051px]:grid-rows-[auto_1fr] min-[1051px]:gap-x-8 min-[1051px]:gap-y-10">
            {/* ABOUT TEXT */}
            <div className="about-copy flex max-w-170 flex-col min-[1051px]:col-start-1 min-[1051px]:row-start-1 min-[1051px]:pt-32">
              <div className="about-eyebrow flex flex-col min-[1051px]:mb-[clamp(16px,2.5vw,36px)] min-[1051px]:gap-[clamp(12px,1.8vw,24px)]">
                <span
                  aria-hidden="true"
                  className="about-eyebrow-line bg-[#c9a03d] min-[1051px]:h-0.75 min-[1051px]:w-[clamp(32px,3.5vw,56px)]"
                />
                <span className="about-eyebrow-text font-['Outfit',sans-serif] font-light uppercase text-[#c9a03d] min-[1051px]:text-[clamp(0.65rem,1.1vw,1.1rem)] min-[1051px]:tracking-[0.42em]">
                  About Us
                </span>
              </div>

              <h2
                id="about-heading"
                className="about-heading font-['Cormorant_Garamond',serif] font-semibold text-[#f0ebe3] min-[1051px]:text-[clamp(2.2rem,4vw,4.8rem)] min-[1051px]:leading-[1.05] min-[1051px]:tracking-tight"
              >
                ONE VISION
                <br />
                <span className="font-light italic text-[#e2c06a]">
                  MANY EXPERTS
                </span>
              </h2>

              <p className="about-description font-['Outfit',sans-serif] font-light text-[#8a8279] min-[1051px]:mt-[clamp(16px,2vw,28px)] min-[1051px]:max-w-[26em] min-[1051px]:text-[clamp(0.85rem,1.1vw,1.15rem)] min-[1051px]:leading-[1.85]">
                SKS Groups brings together architects, engineers, construction
                experts, technology specialists and more — to turn ideas into
                complete, real-world solutions.
              </p>
            </div>

            {/* COMPLETE ABOUT COLLAGE */}
            <div
              aria-label="SKS Groups — architects, engineers and builders"
              className="about-image-wrap group relative flex w-full items-end justify-center self-stretch focus-visible:outline-none min-[1051px]:col-start-2 min-[1051px]:row-span-2 min-[1051px]:row-start-1 min-[1051px]:justify-end"
              style={
                {
                  '--about-img-x': ABOUT_IMAGE_POSITION.x,
                  '--about-img-y': ABOUT_IMAGE_POSITION.y,
                } as React.CSSProperties
              }
            >
              <Image
                src="/about/about.png"
                alt="SKS Groups — architects, engineers and builders"
                width={1650}
                height={2000}
                priority
                sizes="(max-width: 739px) 100vw, (max-width: 1050px) 56vw, 55vw"
                draggable={false}
                className="block h-auto w-full origin-bottom-right select-none object-contain object-bottom transition-transform duration-1000 ease-out min-[1051px]:h-full min-[1051px]:w-auto min-[1051px]:max-w-full min-[1051px]:object-bottom-right"
              />
            </div>

            {/* DESKTOP FINAL STATEMENT (acts as pinned Services header on >= 1051px) */}
            <div
              className="about-desktop-statement flex flex-col items-start justify-between gap-6 pb-[clamp(28px,4vh,50px)] pt-10 min-[1051px]:col-start-1 min-[1051px]:row-start-2 min-[1051px]:flex-row min-[1051px]:items-end min-[1051px]:gap-10 min-[1051px]:self-end"
              style={
                {
                  '--about-txt-x': ABOUT_BOTTOM_TEXT_POSITION.x,
                  '--about-txt-y': ABOUT_BOTTOM_TEXT_POSITION.y,
                } as React.CSSProperties
              }
            >
              <h2 className="w-full max-w-162.5 font-['Cormorant_Garamond',serif] text-[clamp(2.1rem,3.8vw,4.2rem)] font-semibold leading-[1.05] tracking-tight text-[#f0ebe3]">
                Confidence built on
                <br />
                credibility, creativity
                <br />
                and capability.
              </h2>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="about-divider h-px w-full bg-[rgba(240,235,227,0.22)]"
          />
        </div>
      </div>

      {/* ============================================================
          PART 2: SERVICES BLOCK (visibly Section 2)
          ============================================================ */}
      <div
        ref={servicesRef}
        id="services"
        className="sks-services-section relative z-20 w-full"
      >
        {/* Mobile & Tablet Pinned Services Header (hidden on Desktop >= 1051px) */}
        <div className="services-responsive-header">
          <h2 className="services-responsive-title">
            Confidence built on
            <br />
            credibility, creativity
            <br />
            and capability.
          </h2>

          {/* Tablet-only live slide progress indicator */}
          <div className="services-tablet-counter" aria-hidden="true">
            <span className="services-tablet-counter-label">Capabilities</span>
            <div className="services-tablet-counter-value">
              <span
                ref={tabletCounterRef}
                className="services-tablet-counter-current"
              >
                01
              </span>
              <span className="services-tablet-counter-total">
                / {String(SERVICES.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        <div
          className="sks-card-viewport"
          style={{ '--sks-grain': sksTexture } as React.CSSProperties}
        >
          {SERVICES.map((service, index) => {
            const indexLabel = String(index + 1).padStart(2, '0');

            return (
              <article
                key={service.title}
                ref={(el) => {
                  cardsRef.current[index] = el;
                }}
                className="sks-card"
                style={
                  {
                    '--card-base': service.cardBase,
                    '--card-glow-primary': service.glowPrimary,
                    '--card-glow-secondary': service.glowSecondary,
                    '--card-glow-pos': service.glowPos,
                    '--card-glow-pos-alt': service.glowPosAlt,
                  } as React.CSSProperties
                }
              >
                <div className="sks-container sks-card-inner">
                  <div className="sks-grid">
                    {/* Tablet-only magazine top bar */}
                    <div className="sks-tablet-topbar" aria-hidden="true">
                      <span className="sks-tablet-index">{indexLabel}</span>
                      <span className="sks-tablet-rule" />
                      <span className="sks-tablet-tag">{service.title}</span>
                    </div>

                    <div className="sks-image-col">
                      <img
                        src={service.imageUrl}
                        alt={service.title}
                        loading={index === 0 ? 'eager' : 'lazy'}
                      />
                    </div>

                    <div className="sks-text-col">
                      <div className="sks-text-wrapper">
                        <div className="project-ghost-num">{indexLabel}</div>

                        {/* Tablet-only editorial left rail */}
                        <div className="sks-tablet-meta-col" aria-hidden="true">
                          <span className="sks-tablet-meta-bar" />
                          <span className="sks-tablet-meta-kicker">
                            Service {indexLabel}
                          </span>
                        </div>

                        <h3 className="sks-service-label">{service.title}</h3>
                        <p className="sks-content-desc">
                          {service.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}