// components/sections/ApproachSection.tsx
'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

const sksTexture = `url("data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="5" seed="11" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#noise)" opacity="1" />
  </svg>
`)}")`;

type Step = {
  number: string;
  title: string;
  text: string;
  deliverables: string[];
  colors: [string, string];
  image: string;
};

const STEPS: Step[] = [
  {
    number: '01',
    title: 'Understand',
    text: 'We begin by understanding the requirement, the environment, and what success needs to look like. Site, budget, constraints, and intent are captured before a single line is drawn.',
    deliverables: ['Site Analysis', 'Requirement Brief', 'Feasibility Notes', 'Success Criteria'],
    colors: ['#6F5230', '#AB9C89'],
    image: '/approach/Understand.webp',
  },
  {
    number: '02',
    title: 'Plan',
    text: 'Every strong result starts with a clear plan, realistic timelines, and considered decisions. Concept layouts, schedules, and material strategy are aligned before execution begins.',
    deliverables: ['Concept Layout', 'Schedule Plan', 'Material Strategy', 'Cost Outline'],
    colors: ['#2A4F42', '#7FA595'],
    image: '/approach/Plan.webp',
  },
  {
    number: '03',
    title: 'Execute',
    text: 'Our focus shifts from planning to disciplined execution, coordination, and problem solving. Trades, materials, and timelines are held to a single line of intent on site.',
    deliverables: ['Site Supervision', 'Trade Coordination', 'Quality Control', 'Progress Reports'],
    colors: ['#38506A', '#8DA4BF'],
    image: '/approach/Execute.webp',
  },
  {
    number: '04',
    title: 'Deliver',
    text: 'The final result is measured by quality, reliability, and how well it performs in the real world. Handover is measured against what was promised — and then some.',
    deliverables: ['Final Inspection', 'Handover Docs', 'Post-Delivery Support', 'Warranty'],
    colors: ['#5C3541', '#B58C98'],
    image: '/approach/Delivery.webp',
  },
];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export default function ApproachSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const metricsRef = useRef({ base: 84, step: 14 });

  const [inView, setInView] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [seen, setSeen] = useState(-1);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setInView(true); return; }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setInView(true); observer.disconnect(); }
      },
      { threshold: 0.1, rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(el);
    const fallback = window.setTimeout(() => setInView(true), 2500);
    return () => { observer.disconnect(); window.clearTimeout(fallback); };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const stack = stackRef.current;
    const side = sideRef.current;
    const panel = panelRef.current;
    if (!section || !stack || !side || !panel) return;

    const mqDesk = window.matchMedia('(min-width: 980px)');
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let lastTail = -1;
    let lastProg = '';
    const lastStick: string[] = [];
    const lastPadB: string[] = [];
    const lastTf: string[] = [];
    const lastCover: string[] = [];
    const rail = section.querySelector<HTMLElement>('.sks-ap-steps');

    // position: sticky only works if no ancestor clips overflow. If one does,
    // we quietly fall back to the JS-positioned stack.
    const canSticky = (() => {
      let el: HTMLElement | null = section.parentElement;
      while (el && el !== document.body && el !== document.documentElement) {
        const cs = getComputedStyle(el);
        if (/(auto|scroll|hidden)/.test(`${cs.overflowX} ${cs.overflowY}`)) return false;
        el = el.parentElement;
      }
      return true;
    })();

    const mqPhone = window.matchMedia('(max-width: 639px)');
    const mqTouch = window.matchMedia('(hover: none), (pointer: coarse)');

    // base = where the first card sticks. On phones the header is pinned, so the
    // cards stack right below it (measured, so it fits every screen size).
    const metrics = () => {
      const desk = mqDesk.matches;

      if (desk) return { desk, base: 118, step: 26 };

      if (mqPhone.matches) {
        const headerHeight = Math.ceil(side.getBoundingClientRect().height);

        return {
          desk,
          base: headerHeight + 64,
          step: 12,
        };
      }

      return { desk, base: 84, step: 14 };
    };

    const update = () => {
      raf = 0;
      const slots = slotRefs.current.filter(Boolean) as HTMLDivElement[];
      const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
      const n = cards.length;
      if (!n || slots.length !== n) return;

      const vh = window.innerHeight || 1;
      const { desk, base, step } = metrics();
      metricsRef.current = { base, step };
      // Touch devices always use native sticky, even on the desktop layout (iPad Pro 13")
      const sticky = canSticky && (!desk || mqTouch.matches);
      const stackRect = stack.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(slots[0]).marginBottom) || 0;

      if (sticky) {
        if (section.dataset.sticky !== '1') section.dataset.sticky = '1';
      } else if (section.dataset.sticky) {
        delete section.dataset.sticky;
      }

      // Measure inner <article> heights so slot bottom-padding never feeds back into itself.
      const heights: number[] = cards.map((c) => c.offsetHeight);

      // Equalize the bottom edge of every sticky slot to the lowest stacked card
      // so all 4 cards unstick on the exact same pixel (preserving the stepped pile).
      const maxBottomOffset = sticky
        ? Math.max(...heights.map((h, i) => i * step + h))
        : 0;

      // "Natural" positions (where each card sits before any sticking).
      // Built from heights so they stay correct even when cards are sticky.
      const natTop: number[] = [];
      const actual: number[] = [];
      const shift: number[] = [];
      let y = 0;

      cards.forEach((c, i) => {
        const padB = sticky
          ? Math.max(0, Math.round(maxBottomOffset - (i * step + heights[i])))
          : 0;

        natTop[i] = stackRect.top + y;
        y += heights[i] + padB + gap;

        // only write when it changed: writing then measuring every frame forces layout
        const st = `${base + i * step}px`;
        if (lastStick[i] !== st) {
          lastStick[i] = st;
          slots[i].style.setProperty('--stick', st);
        }

        const pb = `${padB}px`;
        if (lastPadB[i] !== pb) {
          lastPadB[i] = pb;
          slots[i].style.setProperty('--pad-b', pb);
        }
      });

      // Phones: match grid bottom to header height at the exact pixel the card pile unsticks,
      // so the header and stepped stack release and scroll away together without colliding.
      const sideHeight = side.getBoundingClientRect().height;
      const tail =
        sticky && mqPhone.matches
          ? Math.max(0, Math.ceil(base - sideHeight + maxBottomOffset))
          : 0;
      if (tail !== lastTail) {
        lastTail = tail;
        section.style.setProperty('--tail', `${tail}px`);
      }

      cards.forEach((c, i) => {
        if (sticky) {
          actual[i] = c.getBoundingClientRect().top;
          shift[i] = 0;
        } else {
          const stick = base + i * step;
          const desired = Math.max(0, stick - natTop[i]);
          const limit = Math.max(0, stackRect.bottom - (natTop[i] + heights[i]));
          shift[i] = Math.min(desired, limit);
          actual[i] = natTop[i] + shift[i];
        }
      });

      let total = 0;
      cards.forEach((c, i) => {
        let p = 0;
        if (i < n - 1) {
          const nextStick = base + (i + 1) * step;
          p = 1 - clamp01(Math.max(0, actual[i + 1] - nextStick) / heights[i]);
          total += p;
        }
        // Touch + native sticky: no per-frame transform at all (the browser moves the
        // cards itself); the darkening overlay alone shows the stacking.
        const useScale = !mqReduce.matches && !(sticky && mqTouch.matches);
        const scale = useScale ? 1 - 0.04 * p : 1;
        const tf = sticky
          ? (useScale ? `scale(${scale.toFixed(4)})` : '')
          : `translate3d(0, ${shift[i].toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        if (lastTf[i] !== tf) { lastTf[i] = tf; c.style.transform = tf; }

        const cv = c.firstElementChild as HTMLElement | null;
        const op = (p * 0.55).toFixed(3);
        if (cv && lastCover[i] !== op) { lastCover[i] = op; cv.style.opacity = op; }
      });

      // set on the small step rail only (a variable on the section would restyle everything inside it)
      const prog = (total / Math.max(1, n - 1)).toFixed(3);
      if (rail && prog !== lastProg) { lastProg = prog; rail.style.setProperty('--prog', prog); }

      const act = Math.min(n - 1, Math.floor(total + 0.35));
      setActiveStep((prev) => (prev === act ? prev : act));

      let seenNow = -1;
      natTop.forEach((t, i) => { if (t < vh * 0.82) seenNow = i; });
      setSeen((prev) => (seenNow > prev ? seenNow : prev));

      if (desk && !sticky) {
        const sideRect = side.getBoundingClientRect();
        const desired = Math.max(0, 112 - sideRect.top);
        const limit = Math.max(0, sideRect.height - panel.offsetHeight);
        panel.style.transform = `translate3d(0, ${Math.min(desired, limit).toFixed(1)}px, 0)`;
      } else {
        panel.style.transform = '';
      }
    };

    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    const settle = window.setTimeout(update, 400);
    document.fonts?.ready.then(schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);

    const sizeObserver = new ResizeObserver(() => {
      schedule();
    });

    sizeObserver.observe(side);
    cardRefs.current.forEach((c) => {
      if (c) sizeObserver.observe(c);
    });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      sizeObserver.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('load', schedule);
    };
  }, []);

  const goTo = (i: number) => {
    const stack = stackRef.current;
    const slots = slotRefs.current.filter(Boolean) as HTMLDivElement[];
    const slot = slots[i];
    if (!stack || !slot) return;
    const { base, step } = metricsRef.current;
    const gap = parseFloat(getComputedStyle(slots[0]).marginBottom) || 0;
    let offset = 0;
    for (let k = 0; k < i; k++) offset += slots[k].offsetHeight + gap;
    const natTop = stack.getBoundingClientRect().top + offset;
    window.scrollTo({
      top: window.scrollY + natTop - (base + i * step) + 2,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="approach"
      ref={sectionRef}
      className={`sks-ap relative isolate w-full bg-transparent ${inView ? 'is-revealed' : ''}`}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Outfit:wght@300;400;500;600;700&display=swap');

        .sks-ap {
          --gold: #c9a03d;
          --gold-light: #e2c06a;
          --text-primary: #f0ebe3;
          --text-secondary: #8a8279;
          --border: rgba(255,255,255,0.06);
          --panel: #0e0e0f;
          --page: #5B5B5B;
          --ease: cubic-bezier(0.22, 1, 0.36, 1);
          --prog: 0;

          padding: clamp(90px, 13vh, 170px) 0;
          font-family: 'Outfit', sans-serif;
          color: var(--text-primary);
          overflow: visible;
        }

        .sks-ap-inner {
          position: relative;
          z-index: 2;
          max-width: 1440px;
          margin: 0 auto;
          padding: 0 clamp(20px, 5vw, 80px);
        }

        .sks-ap-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 48px;
          align-items: stretch;
        }
        @media (min-width: 980px) {
          .sks-ap-grid {
            grid-template-columns: minmax(0, 0.75fr) minmax(0, 1.25fr);
            gap: clamp(48px, 6vw, 96px);
          }
        }

        .sks-ap-side { position: relative; }
        .sks-ap-panel { will-change: transform; }

        .sks-ap-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          font-family: 'Outfit', sans-serif;
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.32em;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: clamp(14px, 3vh, 28px);
          clip-path: inset(0 100% 0 0);
          transition: clip-path 1.1s cubic-bezier(0.65, 0, 0.35, 1);
        }
        .sks-ap.is-revealed .sks-ap-eyebrow {
          clip-path: inset(0 0 0 0);
          transition-delay: 0.1s;
        }
        .sks-ap-diamond {
          width: 7px; height: 7px;
          border: 1px solid var(--gold);
          transform: rotate(45deg);
        }

        .sks-ap-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2.5rem, min(5.8vw, 9.5vh), 5.6rem);
          font-weight: 600;
          line-height: 1;
          letter-spacing: -0.025em;
          color: var(--text-primary);
          margin: 0 0 clamp(12px, 2.8vh, 26px) 0;
        }
        .sks-ap-line {
          display: block;
          padding: 0.04em 0 0.1em;
          clip-path: inset(-10% 100% -10% -5%);
          transition: clip-path 1.25s cubic-bezier(0.65, 0, 0.35, 1);
        }
        .sks-ap.is-revealed .sks-ap-line { clip-path: inset(-10% -5% -10% -5%); }
        .sks-ap.is-revealed .sks-ap-line--1 { transition-delay: 0.25s; }
        .sks-ap.is-revealed .sks-ap-line--2 { transition-delay: 0.5s; }
        .sks-ap-line--2 {
          font-style: italic;
          font-weight: 300;
          color: var(--gold-light);
        }

        .sks-ap-lede {
          max-width: 420px;
          font-family: 'Outfit', sans-serif;
          font-size: 0.95rem;
          font-weight: 300;
          line-height: 1.85;
          color: var(--text-secondary);
          margin: 0;
          opacity: 0;
          transform: translateY(18px);
          filter: blur(6px);
          transition: opacity 1s var(--ease), transform 1s var(--ease), filter 1s var(--ease);
        }
        .sks-ap.is-revealed .sks-ap-lede {
          opacity: 1;
          transform: none;
          filter: blur(0);
          transition-delay: 0.85s;
        }

        /* Step index + scroll rail */
        .sks-ap-steps {
          position: relative;
          list-style: none;
          margin: clamp(20px, 5vh, 44px) 0 0;
          padding: 0 0 0 28px;
        }

        /* BOLDER FLOW LINES */
        .sks-ap-steps::before,
        .sks-ap-steps::after {
          content: '';
          position: absolute;
          left: -1px;
          top: 0;
          width: 2px;
          border-radius: 2px;
        }
        .sks-ap-steps::before {
          height: 100%;
          background: rgba(255,255,255,0.15);
          transform: scaleY(0);
          transform-origin: top;
          transition: transform 1.2s cubic-bezier(0.65, 0, 0.35, 1);
        }
        .sks-ap.is-revealed .sks-ap-steps::before { transform: scaleY(1); transition-delay: 1s; }
        .sks-ap-steps::after {
          height: calc(var(--prog) * 100%);
          background: var(--gold);
        }

        .sks-ap-step {
          position: relative;
          display: flex;
          align-items: baseline;
          gap: 16px;
          width: 100%;
          padding: clamp(5px, 1.2vh, 10px) 0;
          border: 0;
          background: transparent;
          color: inherit;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.8s var(--ease), transform 0.8s var(--ease);
        }
        .sks-ap.is-revealed .sks-ap-step { opacity: 1; transform: none; }
        .sks-ap.is-revealed .sks-ap-steps li:nth-child(1) .sks-ap-step { transition-delay: 1.1s; }
        .sks-ap.is-revealed .sks-ap-steps li:nth-child(2) .sks-ap-step { transition-delay: 1.2s; }
        .sks-ap.is-revealed .sks-ap-steps li:nth-child(3) .sks-ap-step { transition-delay: 1.3s; }
        .sks-ap.is-revealed .sks-ap-steps li:nth-child(4) .sks-ap-step { transition-delay: 1.4s; }

        /* FLOW DOTS */
        .sks-ap-step::before {
          content: '';
          position: absolute;
          left: -28px;
          top: 50%;
          width: 8px;
          height: 8px;
          transform: translate(-50%, -50%);
          background: var(--page);
          border: 2px solid rgba(255,255,255,0.3);
          border-radius: 50%;
          transition: background 0.4s ease, border-color 0.4s ease, transform 0.4s var(--ease);
          z-index: 2;
        }

        .sks-ap-step.is-active::before {
          background: var(--c2);
          border-color: var(--c2);
          transform: translate(-50%, -50%) scale(1.3);
        }

        .sks-ap-step-num {
          font-family: 'Outfit', sans-serif;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          color: rgba(255,255,255,0.38);
          transition: color 0.4s ease;
        }
        .sks-ap-step-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(1.15rem, 3.2vh, 1.5rem);
          font-weight: 600;
          letter-spacing: -0.025em;
          color: rgba(255,255,255,0.38);
          transition: color 0.4s ease, transform 0.5s var(--ease);
        }
        .sks-ap-step.is-active .sks-ap-step-num { color: var(--c2); }
        .sks-ap-step.is-active .sks-ap-step-title { color: var(--text-primary); transform: translateX(6px); }

        .sks-ap-stack {
          position: relative;
          padding-bottom: clamp(40px, 12vh, 140px);
        }

        .sks-ap-card-slot {
          margin-bottom: 26px;
        }

        .sks-ap-card {
          position: relative;
          display: grid;
          grid-template-columns: 56px minmax(0, 1fr);
          min-height: 470px;
          border: 1px solid var(--border);
          border-radius: 6px;
          overflow: hidden;
          background: var(--panel);
          transform-origin: 50% 0;
          will-change: transform;
          opacity: 0;
          transition: opacity 0.9s var(--ease), border-color 0.5s ease;
        }
        @media (min-width: 640px) {
          .sks-ap-card { grid-template-columns: 76px minmax(0, 1fr); }
        }
        .sks-ap-card.is-in { opacity: 1; }

        /* Dark overlay that fades in as the next card covers this one.
           JS sets its opacity directly (a CSS variable on the card would force
           a style recalculation of the whole big card on every scroll frame). */
        .sks-ap-cover {
          position: absolute;
          inset: 0;
          background: #0b0b0b;
          opacity: 0;
          pointer-events: none;
          z-index: 10;
          will-change: opacity;
        }

        .sks-ap-spine {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 24px 0;
          background: var(--c1);
          color: var(--text-primary);
          clip-path: inset(0 0 100% 0);
          transition: clip-path 1.1s cubic-bezier(0.65, 0, 0.35, 1) 0.1s;
        }
        .sks-ap-card.is-in .sks-ap-spine { clip-path: inset(0 0 0 0); }
        .sks-ap-spine-num {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.9rem;
          font-weight: 600;
          line-height: 1;
          letter-spacing: -0.025em;
        }
        .sks-ap-spine-label {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-family: 'Outfit', sans-serif;
          font-size: 0.66rem;
          font-weight: 600;
          letter-spacing: 0.32em;
          text-transform: uppercase;
          opacity: 0.8;
          white-space: nowrap;
        }

        .sks-ap-layout {
          display: grid;
          grid-template-columns: 1fr;
          grid-template-rows: auto minmax(240px, 1fr);
          align-items: stretch;
          height: 100%;
          min-height: 100%;
        }
        @media (min-width: 768px) {
          .sks-ap-layout {
            grid-template-columns: 1.15fr 0.85fr;
            grid-template-rows: minmax(0, 1fr);
          }
        }

        .sks-ap-content {
          display: flex;
          flex-direction: column;
          padding: clamp(26px, 3.6vw, 48px);
          background: linear-gradient(140deg, color-mix(in srgb, var(--c1) 12%, transparent) 0%, transparent 40%);
          min-width: 0;
        }

        .sks-ap-image-wrap {
          position: relative;
          width: 100%;
          height: 100%;
          min-height: 240px;
          overflow: hidden;
          background: #0e0e0f;
          border-top: 1px solid var(--border);
        }
        @media (min-width: 768px) {
          .sks-ap-image-wrap {
            min-height: 0;
            border-top: 0;
            border-left: 1px solid var(--border);
          }
        }

        .sks-ap-image {
          position: absolute;
          top: -2px;
          left: -2px;
          width: calc(100% + 4px);
          height: calc(100% + 4px);
          object-fit: cover;
          object-position: center;
          display: block;
          border: 0;
          transition: transform 1.2s cubic-bezier(0.22, 1, 0.36, 1);
          transform-origin: center center;
        }

        .sks-ap-image-tint {
          position: absolute;
          inset: 0;
          background: var(--c1);
          mix-blend-mode: color;
          opacity: 0.7;
          transition: opacity 0.7s ease, background-color 0.7s ease;
          pointer-events: none;
          z-index: 2;
        }
        .sks-ap-image-shade {
          position: absolute;
          inset: 0;
          background: #000;
          opacity: 0.3;
          transition: opacity 0.7s ease;
          pointer-events: none;
          z-index: 1;
        }

        /* Hover effects: real mouse only. On touch screens a finger-down counts as
           :hover, which zoomed the image and faded the tint while scrolling = glitch. */
        @media (hover: hover) and (pointer: fine) {
          .sks-ap-card:hover { border-color: color-mix(in srgb, var(--c2) 40%, transparent); }
          .sks-ap-step:hover .sks-ap-step-title { color: var(--text-secondary); }
          .sks-ap-card:hover .sks-ap-image { transform: scale(1.06); }
          .sks-ap-card:hover .sks-ap-image-tint { opacity: 0; }
          .sks-ap-card:hover .sks-ap-image-shade { opacity: 0.1; }
        }

        .sks-ap-rev {
          opacity: 0;
          transform: translateY(24px);
          filter: blur(8px);
          transition: opacity 0.9s var(--ease), transform 0.9s var(--ease), filter 0.9s var(--ease);
        }
        .sks-ap-card.is-in .sks-ap-rev { opacity: 1; transform: none; filter: blur(0); }
        .sks-ap-card.is-in .sks-ap-card-title { transition-delay: 0.25s; }
        .sks-ap-card.is-in .sks-ap-card-text { transition-delay: 0.4s; }
        .sks-ap-card.is-in .sks-ap-list-wrap { transition-delay: 0.55s; }

        /* CARD TYPOGRAPHY UPDATED TO MATCH PROJECTS PAGE */
        .sks-ap-card-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2.7rem, 5vw, 4.2rem);
          font-weight: 600;
          line-height: 0.96;
          letter-spacing: -0.025em;
          color: var(--text-primary);
          margin: 0 0 16px 0;
        }

        .sks-ap-card-text {
          font-family: 'Outfit', sans-serif;
          font-size: 0.95rem;
          font-weight: 300;
          line-height: 1.85;
          color: var(--text-secondary);
          margin: 0;
        }

        .sks-ap-list-wrap { margin-top: auto; padding-top: 32px; }

        .sks-ap-sub {
          margin-bottom: 12px;
          font-family: 'Outfit', sans-serif;
          font-size: 0.64rem;
          font-weight: 700;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: var(--c2);
        }

        .sks-ap-check {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: 1fr;
          border-top: 1px solid var(--border);
        }

        .sks-ap-check li {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 0;
          border-bottom: 1px solid var(--border);
          font-family: 'Outfit', sans-serif;
          font-size: 0.82rem;
          font-weight: 300;
          letter-spacing: 0.03em;
          color: var(--text-primary);
          opacity: 0;
          transform: translateX(16px);
          transition: opacity 0.7s var(--ease), transform 0.8s var(--ease);
        }
        .sks-ap-card.is-in .sks-ap-check li { opacity: 1; transform: none; }
        .sks-ap-card.is-in .sks-ap-check li:nth-child(1) { transition-delay: 0.65s; }
        .sks-ap-card.is-in .sks-ap-check li:nth-child(2) { transition-delay: 0.75s; }
        .sks-ap-card.is-in .sks-ap-check li:nth-child(3) { transition-delay: 0.85s; }
        .sks-ap-card.is-in .sks-ap-check li:nth-child(4) { transition-delay: 0.95s; }

        .sks-ap-tick { width: 16px; height: 16px; flex-shrink: 0; color: var(--c2); }
        .sks-ap-tick path {
          stroke-dasharray: 24;
          stroke-dashoffset: 24;
          transition: stroke-dashoffset 0.7s cubic-bezier(0.65, 0, 0.35, 1);
        }
        .sks-ap-card.is-in .sks-ap-check li .sks-ap-tick path { stroke-dashoffset: 0; }
        .sks-ap-card.is-in .sks-ap-check li:nth-child(1) .sks-ap-tick path { transition-delay: 0.95s; }
        .sks-ap-card.is-in .sks-ap-check li:nth-child(2) .sks-ap-tick path { transition-delay: 1.05s; }
        .sks-ap-card.is-in .sks-ap-check li:nth-child(3) .sks-ap-tick path { transition-delay: 1.15s; }
        .sks-ap-card.is-in .sks-ap-check li:nth-child(4) .sks-ap-tick path { transition-delay: 1.25s; }

        @media (min-width: 980px) and (max-height: 800px) {
          .sks-ap-lede { font-size: 0.88rem; line-height: 1.6; max-width: 400px; }
        }
        @media (min-width: 980px) and (max-height: 660px) {
          .sks-ap-lede { display: none; }
        }

        @media (max-width: 979px) {
          .sks-ap-steps { display: none; }
          .sks-ap-card { min-height: auto; }
          .sks-ap-check { grid-template-columns: 1fr 1fr; column-gap: 32px; }
        }
        @media (max-width: 559px) {
          .sks-ap-check { grid-template-columns: 1fr; }
        }

        /* Native sticky stacking on phones/tablets (set by JS only when the page
           allows it). The browser moves the slots itself, so no per-frame JS
           positioning and no lag/jitter while touch-scrolling. */
        .sks-ap[data-sticky="1"] .sks-ap-card-slot {
          position: sticky;
          top: var(--stick, 84px);
          padding-bottom: var(--pad-b, 0px);
          pointer-events: none;
        }
        .sks-ap[data-sticky="1"] .sks-ap-card {
          pointer-events: auto;
          will-change: auto;
        }
        /* Desktop-layout left panel (e.g. iPad Pro 13" = 1032px): pinned by the browser too */
        @media (min-width: 980px) {
          .sks-ap[data-sticky="1"] .sks-ap-panel {
            position: sticky;
            top: 112px;
            will-change: auto;
          }
        }

        /* Touch screens of ANY size (phones, iPad, iPad Pro): lighter effects.
           Blur filters and the blend-mode tint were re-painted on every scroll frame. */
        @media (hover: none), (pointer: coarse) {
          .sks-ap-rev,
          .sks-ap-card.is-in .sks-ap-rev,
          .sks-ap-lede,
          .sks-ap.is-revealed .sks-ap-lede { filter: none; }
          .sks-ap-image-tint { mix-blend-mode: normal; opacity: 0.38; }
        }

        /* ───────────── PHONES (up to 639px) ─────────────
           Header on the left with a slim dotted step rail on the right,
           then compact side-by-side cards: spine | text | image.
           Everything is sized with clamp()/vw so it scales on every phone. */
        @media (max-width: 639px) {
          /* --tail (set by JS) shortens the area the pinned header lives in, so the
             header lets go at the exact pixel the stepped card pile unsticks; the
             section padding adds the same amount back so the page length doesn't change. */
          .sks-ap { padding: 96px 0 calc(56px + var(--tail, 0px)); --sks-ap-bg: #0b0b0c; }
          .sks-ap-inner { --ap-pad: clamp(16px, 5vw, 28px); padding: 0 var(--ap-pad); }
          /* flow-root (not grid) so the header can stay pinned for the whole stack */
          .sks-ap-grid { display: flow-root; }
          .sks-ap-side { margin-bottom: 34px; }

          /* Header stays locked at the top while the cards change beneath it */
          .sks-ap[data-sticky="1"] .sks-ap-side {
            position: sticky;
            top: 0;
            z-index: 30;
            margin: 0 calc(var(--ap-pad) * -1) 0;
            padding: 18px var(--ap-pad) 14px;
            /* background: var(--sks-ap-bg); */
          }
          /* soft fade where the cards slide under the pinned header */
          .sks-ap[data-sticky="1"] .sks-ap-side::after {
            content: '';
            position: absolute;
            left: 0; right: 0; top: 100%;
            height: 14px;
            /* background: linear-gradient(var(--sks-ap-bg), transparent); */
            pointer-events: none;
          }

          .sks-ap-panel { position: relative; padding-right: 34px; }
          .sks-ap-eyebrow { font-size: 0.6rem; letter-spacing: 0.28em; margin-bottom: 14px; }
          .sks-ap-title { font-size: clamp(2.2rem, 9.6vw, 3.2rem); margin-bottom: 10px; }
          .sks-ap-lede {
            max-width: none;
            font-size: clamp(0.68rem, 3vw, 0.8rem);
            line-height: 1.6;
          }

          /* Step rail: vertical line with 4 tappable dots on the right edge */
          .sks-ap-steps {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            position: absolute;
            right: 8px;
            top: 62px;   /* clears the menu button */
            bottom: 4px;
            width: 0;
            margin: 0;
            padding: 0;
          }
          .sks-ap-steps::before,
          .sks-ap-steps::after { left: -1px; top: 12px; }
          .sks-ap-steps::before { height: calc(100% - 24px); }
          .sks-ap-steps::after  { height: calc(var(--prog) * (100% - 24px)); }
          .sks-ap-steps li { height: 24px; list-style: none; }
          .sks-ap-step {
            display: block;
            width: 24px;
            height: 24px;
            margin-left: -12px;
            padding: 0;
            -webkit-tap-highlight-color: transparent;
          }
          .sks-ap-step::before { left: 50%; top: 50%; }
          .sks-ap-step-num,
          .sks-ap-step-title { display: none; }

          /* Compact horizontal cards */
          .sks-ap-stack {
            padding-bottom: 0;
            margin-bottom: calc(var(--tail, 0px) * -1);
          }
          .sks-ap-card-slot {
            margin-bottom: 14px;
          }
          .sks-ap-card-slot:last-child {
            margin-bottom: 0;
          }
          .sks-ap-card {
            grid-template-columns: clamp(30px, 9vw, 40px) minmax(0, 1fr);
            min-height: 0;
            border-radius: 8px;
          }
          .sks-ap-spine { padding: 14px 0; justify-content: flex-start; }
          .sks-ap-spine-num { font-size: clamp(0.95rem, 4vw, 1.2rem); }
          .sks-ap-spine-label { display: none; }

          .sks-ap-layout {
            grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
            grid-template-rows: minmax(0, 1fr);
          }
          .sks-ap-content { padding: clamp(14px, 4.2vw, 20px) clamp(12px, 3.6vw, 18px); }
          .sks-ap-card-title {
            font-size: clamp(1.5rem, 7.4vw, 2.1rem);
            margin-bottom: 8px;
          }
          .sks-ap-card-text {
            font-size: clamp(0.64rem, 2.9vw, 0.78rem);
            line-height: 1.6;
          }
          .sks-ap-list-wrap { padding-top: 14px; }
          .sks-ap-sub { font-size: 0.52rem; letter-spacing: 0.2em; margin-bottom: 6px; }
          .sks-ap-check { grid-template-columns: 1fr; }
          .sks-ap-check li {
            gap: 8px;
            padding: 7px 0;
            font-size: clamp(0.62rem, 2.8vw, 0.74rem);
          }
          .sks-ap-tick { width: 12px; height: 12px; }

          .sks-ap-image-wrap {
            min-height: 0;
            border-top: 0;
            border-left: 1px solid var(--border);
          }

          /* Lighter effects on phones: the blur filters and the blend-mode tint were
             re-painted every scroll frame and made the cards flicker. */
          .sks-ap-rev { filter: none; transform: translateY(14px); }
          .sks-ap-card.is-in .sks-ap-rev { transform: none; }
          .sks-ap-lede { filter: none; }
          .sks-ap-image-tint { mix-blend-mode: normal; opacity: 0.38; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sks-ap *, .sks-ap *::before, .sks-ap *::after { transition: none !important; }
          .sks-ap-eyebrow, .sks-ap-line, .sks-ap-spine { clip-path: none !important; }
          .sks-ap-lede, .sks-ap-step, .sks-ap-card, .sks-ap-rev, .sks-ap-check li {
            opacity: 1 !important; transform: none !important; filter: none !important;
          }
          .sks-ap-steps::before { transform: none !important; }
          .sks-ap-tick path { stroke-dashoffset: 0 !important; }
        }
      `}</style>

      <div className="sks-ap-inner">
        <div className="sks-ap-grid">
          <div ref={sideRef} className="sks-ap-side">
            <div ref={panelRef} className="sks-ap-panel">
              <div className="sks-ap-eyebrow">
                Our Approach
              </div>

              <h2 className="sks-ap-title">
                <span className="sks-ap-line sks-ap-line--1">From idea</span>
                <span className="sks-ap-line sks-ap-line--2">to reality.</span>
              </h2>

              <p className="sks-ap-lede">
                Four steps that hold their shape from the first conversation to the
                final handover. Every decision and every site visit belongs to the
                same line of intent.
              </p>

              <ol className="sks-ap-steps" aria-label="Process steps">
                {STEPS.map((step, i) => (
                  <li key={step.number}>
                    <button
                      type="button"
                      className={`sks-ap-step ${i === activeStep ? 'is-active' : ''}`}
                      style={{ '--c2': step.colors[1] } as CSSProperties}
                      onClick={() => goTo(i)}
                      aria-label={`Go to step ${step.number}: ${step.title}`}
                      aria-current={i === activeStep ? 'step' : undefined}
                    >
                      <span className="sks-ap-step-num">{step.number}</span>
                      <span className="sks-ap-step-title">{step.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div ref={stackRef} className="sks-ap-stack">
            {STEPS.map((step, i) => (
              <div
                key={step.number}
                ref={(el) => { slotRefs.current[i] = el; }}
                className="sks-ap-card-slot"
              >
                <article
                  ref={(el) => { cardRefs.current[i] = el; }}
                  className={`sks-ap-card ${i <= seen || (i === 0 && inView) ? 'is-in' : ''}`}
                  style={{
                    '--c1': step.colors[0],
                    '--c2': step.colors[1],
                  } as CSSProperties}
                >
                  <span className="sks-ap-cover" aria-hidden="true" />
                  <div className="sks-ap-spine" aria-hidden="true">
                    <span className="sks-ap-spine-num">{step.number}</span>
                    <span className="sks-ap-spine-label">
                      Step {step.number} / {String(STEPS.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="sks-ap-layout">
                    <div className="sks-ap-content">
                      <h3 className="sks-ap-card-title sks-ap-rev font-['Cormorant_Garamond',serif]">{step.title}</h3>
                      <p className="sks-ap-card-text sks-ap-rev font-['Outfit',sans-serif]">{step.text}</p>

                      <div className="sks-ap-list-wrap sks-ap-rev">
                        <div className="sks-ap-sub font-['Outfit',sans-serif]">Deliverables</div>
                        <ul className="sks-ap-check">
                          {step.deliverables.map((d) => (
                            <li key={d} className="font-['Outfit',sans-serif]">
                              <svg className="sks-ap-tick" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path
                                  d="M2.5 8.5l3.5 3.5 7.5-8"
                                  stroke="currentColor"
                                  strokeWidth="1.4"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              {d}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="sks-ap-image-wrap">
                      <img
                        src={step.image}
                        alt={step.title}
                        className="sks-ap-image"
                        loading="eager"
                      />
                      <div className="sks-ap-image-shade" />
                      <div className="sks-ap-image-tint" />
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          zIndex: 56,
          backgroundImage: sksTexture,
          backgroundRepeat: 'repeat',
          backgroundSize: '140px 140px',
          mixBlendMode: 'soft-light',
        }}
      /> */}
    </section>
  );
}