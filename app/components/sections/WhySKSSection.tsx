//WHY SKS
'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/dist/ScrollToPlugin';
import { useLenis } from 'lenis/react';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const reasons = [
  {
    number: '01',
    shortTitle: 'Vision',
    title: 'Everything, Under One Vision.',
    text: 'We bring diverse services and expertise together, giving you a more connected and seamless project experience.',
  },
  {
    number: '02',
    shortTitle: 'Commitment',
    title: 'Your Vision, Our Commitment.',
    text: 'We take the time to understand your aspirations and translate them into thoughtful, purposeful spaces.',
  },
  {
    number: '03',
    shortTitle: 'Expertise',
    title: 'The Right Expertise, Together.',
    text: "We connect you with the right professionals across architecture, construction, and technical services to meet your project's unique needs.",
  },
  {
    number: '04',
    shortTitle: 'Creation',
    title: 'From Concept to Creation.',
    text: 'We bridge the gap between architectural vision and on-ground execution, bringing ideas closer to reality.',
  },
  {
    number: '05',
    shortTitle: 'Solutions',
    title: 'Solutions Shaped Around You.',
    text: 'No two projects are alike. We tailor our approach to your priorities, challenges, and ambitions.',
  },
  {
    number: '06',
    shortTitle: 'Partnership',
    title: 'A Partner at Every Step.',
    text: 'From the first conversation to the final details, we work to make your project journey more coordinated, confident, and clear.',
  },
];

export default function WhySKSSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const navItemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const stRef = useRef<ScrollTrigger | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const activeRef = useRef(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const { contextSafe } = useGSAP(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const items = itemsRef.current.filter((c): c is HTMLDivElement => c !== null);
    const navItems = navItemsRef.current.filter((c): c is HTMLButtonElement => c !== null);
    if (!items.length) return;

    const getMaxScroll = () => Math.max(0, track.scrollWidth - window.innerWidth);

    // Runs on every tick of the scrubbed track tween, so the card effects
    // always match where the track is actually drawn (no lag => no shaking).
    // Card centres are computed from layout values (offsetLeft/offsetWidth),
    // which are not affected by the scale() we apply, and there is no
    // getBoundingClientRect() call forcing layout on every frame.
    const applyFocus = () => {
      const x = Number(gsap.getProperty(track, 'x')) || 0;
      const vw = window.innerWidth;
      const cx = vw / 2;
      let closestIdx = 0;
      let closestDist = Infinity;

      if (progressRef.current) {
        const p = tweenRef.current ? tweenRef.current.progress() : 0;
        progressRef.current.style.transform = `scaleX(${p})`;
      }

      items.forEach((item, i) => {
        const mid = x + item.offsetLeft + item.offsetWidth / 2;
        const dist = Math.abs(mid - cx);
        const norm = Math.min(dist / (vw * 0.38), 1);

        const scale = 1 - norm * 0.1;
        const opacity = Math.max(0.06, 1 - norm * 0.92);
        const blur = norm * 5;

        item.style.transform = `scale(${scale.toFixed(3)})`;
        item.style.opacity = opacity.toFixed(3);
        item.style.filter = blur < 0.1 ? 'none' : `blur(${blur.toFixed(2)}px)`;

        const numEl = item.querySelector<HTMLElement>('.whysks-num');
        if (numEl) numEl.style.transform = `translateX(${((mid - cx) * 0.05).toFixed(1)}px)`;

        const accent = item.querySelector<HTMLElement>('.whysks-accent');
        if (accent) accent.style.opacity = (1 - norm * 0.6).toFixed(3);

        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      });

      if (counterRef.current) {
        const val = String(closestIdx + 1).padStart(2, '0');
        if (counterRef.current.textContent !== val) counterRef.current.textContent = val;
      }
      activeRef.current = closestIdx;

      navItems.forEach((nav, i) => {
        if (i === closestIdx) {
          nav.classList.add('whysks-nav-active');
          nav.setAttribute('aria-current', 'true');
        } else {
          nav.classList.remove('whysks-nav-active');
          nav.removeAttribute('aria-current');
        }
      });
    };

    const tween = gsap.to(track, {
      x: () => -getMaxScroll(),
      ease: 'none',
      onUpdate: applyFocus,
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${items.length * window.innerHeight}`,
        pin: true,
        scrub: 0.25,
        snap: {
          // Direction-aware snap: a small scroll down always lands on the
          // NEXT card, a small scroll up on the PREVIOUS one (never snaps back).
          snapTo: (value: number, self?: ScrollTrigger) => {
            const last = items.length - 1;
            const pos = value * last; // 0 … last, card index as a float
            const dir = self?.direction ?? 0;
            let idx: number;
            if (dir > 0) idx = Math.ceil(pos - 0.02);
            else if (dir < 0) idx = Math.floor(pos + 0.02);
            else idx = Math.round(pos);
            return Math.min(last, Math.max(0, idx)) / last;
          },
          duration: { min: 0.35, max: 0.75 },
          // wait until the wheel/trackpad gesture has really stopped
          delay: 0.15,
          ease: 'power2.inOut',
        },
        pinSpacing: true,
        invalidateOnRefresh: true,
        onRefresh: () => applyFocus(),
      },
    });

    tweenRef.current = tween;
    stRef.current = tween.scrollTrigger ?? null;
    applyFocus();
  }, { scope: sectionRef, dependencies: [] });

  // ── Click a side-nav name → scroll to that card ──

  //new to avoid the previous sections lenis 
const lenis = useLenis();

const goToCard = contextSafe((index: number) => {
  const st = stRef.current;
  if (!st) return;
  const y = st.start + (st.end - st.start) * (index / (reasons.length - 1));
  const distance = Math.abs(index - activeRef.current);

  if (lenis) {
    lenis.scrollTo(y, {
      duration: Math.min(1.6, 0.6 + distance * 0.2),
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  } else {
    gsap.to(window, {
      scrollTo: { y, autoKill: false },
      duration: Math.min(1.6, 0.6 + distance * 0.2),
      ease: 'power3.inOut',
      overwrite: true,
    });
  }
});

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@200;300;400;500;600&display=swap');

        .whysks {
          position: relative;
          width: 100%;
          height: 100vh;
          background: transparent;
          overflow: hidden;
          font-family: 'Outfit', sans-serif;
          isolation: isolate;
          --card-w: 440px;
        }

        /* ── Noise ── */
        

        /* ── Ambient glow ── */
        .whysks-glow {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 800px; height: 600px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse,
            rgba(134, 100, 54, 0.04) 0%,
            rgba(134, 100, 54, 0.012) 40%,
            transparent 70%
          );
          z-index: 1;
          pointer-events: none;
        }

        /* ── Top transition ── */
        .whysks-top-fade {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 100px;
          background: linear-gradient(to bottom, #131313 0%, transparent 100%);
          z-index: 25;
          pointer-events: none;
        }

        /* ── Header ── */
        .whysks-header {
          position: absolute;
          top: 0; left: 0; right: 0;
          z-index: 30;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: clamp(32px, 4.5vw, 52px) clamp(32px, 5vw, 68px);
        }
        // .whysks-eyebrow {
        //   display: flex;
        //   align-items: center;
        //   gap: 14px;
        // }
        // .whysks-eyebrow-line {
        //   width: 28px; height: 1px;
        //   background: linear-gradient(90deg, rgba(201,160,61,0.45), transparent);
        // }
        .whysks-eyebrow-text {
          font-size: 15px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.3em;
          color: rgba(171, 156, 137, 0.4);
        }

        /* ── Counter ── */
        .whysks-counter {
          display: flex;
          align-items: baseline;
          gap: 3px;
          font-variant-numeric: tabular-nums;
        }
        .whysks-counter-current {
          font-size: 26px;
          font-weight: 300;
          color: rgba(201, 160, 61, 0.6);
          letter-spacing: -0.02em;
          min-width: 34px;
          text-align: right;
        }
        .whysks-counter-sep {
          font-size: 13px;
          font-weight: 300;
          color: rgba(255,255,255,0.08);
          margin: 0 2px;
        }
        .whysks-counter-total {
          font-size: 13px;
          font-weight: 300;
          color: rgba(255,255,255,0.12);
        }

        /* ── Track ── */
        .whysks-track {
          position: absolute;
          top: 0; left: 0;
          height: 100%;
          display: flex;
          align-items: center;
          gap: clamp(36px, 4.5vw, 64px);
          padding: 0 calc(50vw - var(--card-w) / 2);
          z-index: 10;
          will-change: transform;
        }

        /* ── Solid card ── */
        .whysks-item {
          flex-shrink: 0;
          width: var(--card-w);
          display: flex;
          flex-direction: column;
          padding: clamp(36px, 4.5vw, 52px);
          position: relative;
          will-change: transform, opacity, filter;
          backface-visibility: hidden;
          transform-style: flat;

          background: #141414;
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 2px;
          box-shadow:
            0 2px 0 0 rgba(255,255,255,0.015) inset,
            0 16px 48px -12px rgba(0, 0, 0, 0.55);
        }

        /* ── Gold top accent ── */
        // .whysks-accent {
        //   position: absolute;
        //   top: -1px; left: 20%; right: 20%;
        //   height: 1px;
        //   background: linear-gradient(
        //     90deg,
        //     transparent 0%,
        //     rgba(201,160,61,0.35) 40%,
        //     rgba(201,160,61,0.35) 60%,
        //     transparent 100%
        //   );
        //   transition: opacity 0.3s ease;
        // }

        /* ── Number ── */
        .whysks-num {
          font-size: clamp(52px, 5.5vw, 68px);
          font-weight: 400;
          letter-spacing: -0.04em;
          line-height: 1;
          color: rgba(201, 160, 61, 0.07);
          margin-bottom: 36px;
          will-change: transform;
        }

        /* ── Title ── */
        .whysks-title {
          font-size: clamp(22px, 2.6vw, 28px);
          font-weight: 500;
          line-height: 1.2;
          letter-spacing: -0.01em;
          color: #f0ebe3;
          margin-bottom: 20px;
        }

        /* ── Divider ── */
        .whysks-divider {
          width: 32px; height: 1px;
          background: linear-gradient(90deg, rgba(201,160,61,0.3), transparent);
          margin-bottom: 20px;
        }

        /* ── Description ── */
        .whysks-desc {
          font-size: 14px;
          font-weight: 300;
          line-height: 1.9;
          color: rgba(255, 255, 255, 0.6);
          max-width: 350px;
        }

        /* ═════════════════════════════════════════
           RIGHT SIDE NAV
           ═════════════════════════════════════════ */
        .whysks-sidenav {
          position: absolute;
          right: clamp(24px, 4vw, 56px);
          top: 50%;
          transform: translateY(-50%);
          z-index: 30;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 22px;
        }

        .whysks-nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 4px 0;
          background: none;
          border: 0;
          font: inherit;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .whysks-nav-item:focus-visible {
          outline: 1px solid rgba(201, 160, 61, 0.6);
          outline-offset: 4px;
        }
        @media (hover: hover) {
          .whysks-nav-item:hover .whysks-nav-line {
            width: 28px;
            background: rgba(201, 160, 61, 0.35);
          }
          .whysks-nav-item:hover .whysks-nav-label {
            color: rgba(255, 255, 255, 0.55);
          }
          .whysks-nav-active:hover .whysks-nav-label {
            color: rgba(201, 160, 61, 0.85);
          }
        }

        .whysks-nav-line {
          width: 14px;
          height: 1px;
          background: rgba(255, 255, 255, 0.08);
          transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1),
                      background 0.35s ease;
        }

        .whysks-nav-label {
          font-size: 9px;
          font-weight: 400;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: rgba(255, 255, 255, 0.12);
          transition: color 0.35s ease, font-weight 0.35s ease;
          white-space: nowrap;
        }

        /* Active nav state */
        .whysks-nav-active .whysks-nav-line {
          width: 36px;
          background: rgba(201, 160, 61, 0.5);
        }
        .whysks-nav-active .whysks-nav-label {
          color: rgba(201, 160, 61, 0.65);
          font-weight: 500;
        }

        /* ── Progress bar ── */
        .whysks-progress {
          position: absolute;
          bottom: clamp(32px, 4.5vw, 52px);
          left: clamp(32px, 5vw, 68px);
          right: clamp(32px, 5vw, 68px);
          z-index: 30;
          height: 1px;
          background: rgba(255, 255, 255, 0.035);
        }
        .whysks-progress-fill {
          height: 100%;
          width: 100%;
          background: linear-gradient(90deg, rgba(201,160,61,0.15), rgba(201,160,61,0.5));
          transform-origin: left center;
          transform: scaleX(0);
          will-change: transform;
        }

        /* ═════════════════════════════════════════
           RESPONSIVE
           ═════════════════════════════════════════ */
        @media (max-width: 1024px) {
          .whysks-sidenav { right: 16px; gap: 16px; }
          .whysks-nav-label { font-size: 8px; }
        }

        /* Tablet only (769px – 1024px): larger cards */
        @media (min-width: 769px) and (max-width: 1024px) {
          .whysks { --card-w: clamp(540px, 68vw, 680px); }
          .whysks-item { padding: 56px; }
          .whysks-num { font-size: 80px; margin-bottom: 40px; }
          .whysks-title { font-size: 34px; margin-bottom: 26px; }
          .whysks-divider { width: 40px; margin-bottom: 26px; }
          .whysks-desc { font-size: 17px; line-height: 1.85; max-width: 480px; }
        }

        /* Large tablets (iPad Pro 13" = 1032px portrait / 1376px landscape).
           These are wider than 1024px, so they used to fall into the desktop
           sizing. pointer: coarse = touch device, so small desktop windows
           are not affected. */
        @media (min-width: 1025px) and (max-width: 1440px) and (pointer: coarse) {
          .whysks { --card-w: clamp(660px, 62vw, 780px); }
          .whysks-item { padding: 64px; }
          .whysks-num { font-size: 92px; margin-bottom: 44px; }
          .whysks-title { font-size: 40px; margin-bottom: 28px; }
          .whysks-divider { width: 44px; margin-bottom: 28px; }
          .whysks-desc { font-size: 19px; line-height: 1.85; max-width: 540px; }
          .whysks-nav-label { font-size: 10px; }
        }

        /* ── Phones: fully fluid, so every phone gets the same proportions ──
           Card = 88% of the screen width; text and padding scale with the
           screen width too (clamp keeps them within a sensible range). */
        @media (max-width: 768px) {
          .whysks {
            height: 100svh;
            --card-w: min(88vw, 520px);
          }
          .whysks-header { padding: 24px 20px; }
          .whysks-eyebrow-text { font-size: 11px; letter-spacing: 0.2em; }
          .whysks-counter-current { font-size: 22px; }

          .whysks-track { gap: clamp(14px, 4vw, 24px); }
          .whysks-item { padding: clamp(24px, 7.5vw, 40px); }
          .whysks-num {
            font-size: clamp(38px, 11.5vw, 60px);
            margin-bottom: clamp(18px, 5.5vw, 30px);
          }
          .whysks-title {
            font-size: clamp(20px, 6.2vw, 30px);
            margin-bottom: clamp(14px, 4vw, 20px);
          }
          .whysks-divider { margin-bottom: clamp(14px, 4vw, 20px); }
          .whysks-desc {
            font-size: clamp(13px, 3.8vw, 17px);
            line-height: 1.8;
            max-width: none;
          }

          /* Side nav becomes a tappable bottom bar on mobile */
          .whysks-sidenav {
            right: auto;
            left: 50%;
            top: auto;
            bottom: calc(24px + env(safe-area-inset-bottom, 0px));
            transform: translateX(-50%);
            flex-direction: row;
            align-items: center;
            gap: 4px;
          }
          .whysks-nav-item { padding: 14px 5px; }
          .whysks-nav-label { display: none; }
          .whysks-nav-line {
            width: 16px;
            height: 2px;
            background: rgba(255, 255, 255, 0.2);
          }
          .whysks-nav-active .whysks-nav-line {
            width: 32px;
            background: rgba(201, 160, 61, 0.7);
          }
        }

        /* Phones held sideways (short screens, wider than 768px too) */
        @media (max-height: 520px) and (orientation: landscape) {
          .whysks { --card-w: min(60vw, 420px); }
          .whysks-header { padding: 16px 24px; }
          .whysks-item { padding: 20px 24px; }
          .whysks-num { font-size: 30px; margin-bottom: 10px; }
          .whysks-title { font-size: 20px; margin-bottom: 10px; }
          .whysks-divider { width: 32px; margin-bottom: 10px; }
          .whysks-desc { font-size: 13px; line-height: 1.6; max-width: none; }
          .whysks-sidenav { gap: 10px; }
        }
      `}</style>

      <section ref={sectionRef} className="whysks">

        {/* Noise */}
        <div className="whysks-noise" aria-hidden="true" />

        {/* Ambient glow */}
        <div className="whysks-glow" aria-hidden="true" />

        {/* Top transition */}
        <div className="whysks-top-fade" aria-hidden="true" />

        {/* ── Header ── */}
        <div className="whysks-header">
          <div className="whysks-eyebrow">
            <div className="whysks-eyebrow-line" aria-hidden="true" />
            <span className="whysks-eyebrow-text">Why Choose SKS Groups</span>
          </div>
          {/* <div className="whysks-counter">
            <span ref={counterRef} className="whysks-counter-current">01</span>
            <span className="whysks-counter-sep">/</span>
            <span className="whysks-counter-total">06</span>
          </div> */}
        </div>

        {/* ── Right-side nav ── */}
        <nav className="whysks-sidenav" aria-label="Section navigation">
          {reasons.map((reason, i) => (
            <button
              key={reason.number}
              type="button"
              ref={(el) => { navItemsRef.current[i] = el; }}
              className={`whysks-nav-item${i === 0 ? ' whysks-nav-active' : ''}`}
              aria-label={`Go to ${reason.shortTitle}`}
              onClick={() => goToCard(i)}
            >
              <span className="whysks-nav-line" />
              <span className="whysks-nav-label">{reason.shortTitle}</span>
            </button>
          ))}
        </nav>

        {/* ── Horizontal track ── */}
        <div ref={trackRef} className="whysks-track">
          {reasons.map((reason, i) => (
            <div
              key={reason.number}
              ref={(el) => { itemsRef.current[i] = el; }}
              className="whysks-item"
            >
              <div className="whysks-accent" aria-hidden="true" />
              <div className="whysks-num">{reason.number}</div>
              <h3 className="whysks-title">{reason.title}</h3>
              <div className="whysks-divider" aria-hidden="true" />
              <p className="whysks-desc">{reason.text}</p>
            </div>
          ))}
        </div>

        {/* ── Progress bar ── */}
        {/* <div className="whysks-progress">
          <div ref={progressRef} className="whysks-progress-fill" />
        </div> */}

      </section>
    </>
  );
}