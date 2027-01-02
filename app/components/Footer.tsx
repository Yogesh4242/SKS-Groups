//Footer.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useLenis } from 'lenis/react';

/* ============================================================================
   CONDITIONAL ROUTES
============================================================================ */
const hiddenRoutes = [
  "/projects/dreamwalk/project1",
  "/projects/dreamwalk/project2",
  "/projects/dreamwalk/project3",
  "/projects/dreamwalk/project4",
  "/projects/dreamwalk/calibrate",
  "/2d-calibrate",
];

/* ============================================================================
   CONTENT
============================================================================ */
const PHONE = '+91 99628 19789';
const PHONE_HREF = 'tel:+919962819789';
const EMAIL = 'sksgroupinfra@gmail.com';

const NAV = [
  { label: 'Home', href: '/' },
  // { label: 'About', href: '/about' },
  { label: 'Projects', href: '/projects' },
  { label: 'Services', href: '/services' },
  { label: 'Contact', href: '/contact' },
];

const SERVICES = [
  { label: 'Architecture & Design', href: '/services' },
  { label: 'Turnkey Construction', href: '/services' },
  { label: 'Demolition', href: '/services' },
  { label: 'Renovation & Interiors', href: '/services' },
  { label: 'Project Handover', href: '/services' },
];

const SOCIAL = [
  { label: 'WhatsApp', href: 'https://wa.me/919962819789' },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/sksgroupinfra?gwpx=bmg0M2JraHk5cms0',
  },
  { label: 'Google Maps', href: 'https://maps.app.goo.gl/fykXTEDxZTCyjjyx9' },
  // { label: 'LinkedIn', href: '#' },
];

const PROJECTS_3D = [
  {
    label: 'Apache Residence',
    href: 'https://dreamwalk.sksgroups.net/projects/Apache-Residence',
  },
  {
    label: 'NOVA (Villa)',
    href: 'https://dreamwalk.sksgroups.net/projects/NOVA-(Villa)',
  },
  {
    label: 'The Terrace Garden',
    href: 'https://dreamwalk.sksgroups.net/projects/The-Terrace-Garden',
  },
];

const MARQUEE_WORDS = SERVICES.map((s) => s.label);

const sksTexture = `url("data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="5" seed="11" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#noise)" opacity=".7" />
  </svg>
`)}")`;

const rev = (delayMs: number) => ({ '--d': delayMs }) as CSSProperties;

/* ============================================================================
   SMALL PIECES
============================================================================ */
function RollLink({
  href,
  label,
  variant = 'roll',
  className = '',
}: {
  href: string;
  label: string;
  variant?: 'roll' | 'draw' | 'arrow';
  className?: string;
}) {
  const inner =
    variant === 'roll' ? (
      <span className="ft-roll">
        <span className="ft-roll-track">
          <span>{label}</span>
          <span aria-hidden="true">{label}</span>
        </span>
      </span>
    ) : variant === 'draw' ? (
      <span className="ft-draw">
        <span className="ft-draw-text">{label}</span>
        <span className="ft-draw-line" aria-hidden="true" />
      </span>
    ) : (
      <span className="ft-arrow-link">
        <span className="ft-arrow-text">{label}</span>
        <svg
          className="ft-arrow-icon"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 17L17 7M17 7H8M17 7v9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );

  const cls = `ft-link ft-link--${variant} ${className}`;

  if (href.startsWith('/')) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }

  const external = href.startsWith('http');
  return (
    <a
      href={href}
      className={cls}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {inner}
    </a>
  );
}

function Magnetic({
  children,
  strength = 0.4,
}: {
  children: ReactNode;
  strength?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;
    if (window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;

    const move = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      inner.style.transition = 'transform .25s cubic-bezier(.22,1,.36,1)';
      inner.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
    };
    const leave = () => {
      inner.style.transition = 'transform .8s cubic-bezier(.22,1,.36,1)';
      inner.style.transform = 'translate3d(0,0,0)';
    };

    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerleave', leave);
    return () => {
      wrap.removeEventListener('pointermove', move);
      wrap.removeEventListener('pointerleave', leave);
    };
  }, [strength]);

  return (
    <div ref={wrapRef} className="ft-mag">
      <div ref={innerRef} className="ft-mag-in">
        {children}
      </div>
    </div>
  );
}

/* ============================================================================
   CONTACT FORM (one-line)
============================================================================ */
function ContactBar() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    console.log('Lead:', { name, phone });
    setSent(true);
    setName('');
    setPhone('');
    window.setTimeout(() => setSent(false), 3200);
  };

  return (
    <form className="ft-form ft-rev" style={rev(340)} onSubmit={onSubmit}>
      <div className="ft-form-field">
        <label htmlFor="ft-name" className="ft-form-label">
          Full name
        </label>
        <input
          id="ft-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          className="ft-form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="ft-form-field">
        <label htmlFor="ft-phone" className="ft-form-label">
          Phone number
        </label>
        <input
          id="ft-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+91 00000 00000"
          className="ft-form-input"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
      </div>

      <button type="submit" className="ft-form-btn">
        <span>{sent ? "Thanks — we'll call" : 'Request a callback'}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 12h14M13 6l6 6-6 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </form>
  );
}

/* ============================================================================
   FOOTER
============================================================================ */
export default function Footer() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const lenis = useLenis();

  const year = new Date().getFullYear();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
    let ticking = false;

    const measure = () => {
      ticking = false;
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = clamp((vh - r.top) / Math.min(r.height, vh), 0, 1);
      root.style.setProperty('--p', p.toFixed(3));

      const max = document.documentElement.scrollHeight - vh;
      const s = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
      root.style.setProperty('--scroll', s.toFixed(3));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(measure);
    };

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setInView(true);
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      io.observe(root);
    } else {
      setInView(true);
    }

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const goTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.8 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setOrigin = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--ox', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--oy', `${e.clientY - r.top}px`);
  };

  // CHECK CONDITIONAL ROUTES (Placed after hooks to obey React rules)
  const hideFooter = hiddenRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (hideFooter) return null;

  return (
    <footer
      ref={rootRef}
      aria-label="Site footer"
      className={`ft ${inView ? 'is-in' : ''}`}
    >
      <style>{CSS}</style>

      <div
        aria-hidden="true"
        className="ft-grain"
        style={{
          backgroundImage: sksTexture,
          backgroundRepeat: 'repeat',
          backgroundSize: '140px 140px',
        }}
      />

      <div className="ft-marquee ft-rev" style={rev(0)} aria-hidden="true">
        <div className="ft-marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="ft-marquee-set">
              {MARQUEE_WORDS.map((word, i) => (
                <span
                  key={`${copy}-${word}`}
                  className={`ft-marquee-item ${i % 2 ? 'is-fill' : ''}`}
                >
                  {word}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="ft-inner">
        <div className="ft-top">
          <div className="ft-statement">
            <p className="ft-eyebrow ft-rev" style={rev(80)}>
              SKS Groups
            </p>

            <h2 className="ft-headline">
              <span className="ft-hl-line">
                <span className="ft-hl-in" style={rev(160)}>
                  Built with intent.
                </span>
              </span>
              <span className="ft-hl-line">
                <span className="ft-hl-in ft-hl-accent" style={rev(300)}>
                  Made to last.
                </span>
              </span>
            </h2>

            <p className="ft-lede ft-rev" style={rev(480)}>
              Architecture, construction, and handover under one roof — from the
              first sketch to the final key.
            </p>
          </div>

          <nav className="ft-cols" aria-label="Footer">
            <div className="ft-col ft-col--nav ft-rev" style={rev(260)}>
              <h3 className="ft-col-title">Navigate</h3>
              <ul>
                {NAV.map((l) => (
                  <li key={l.label}>
                    <RollLink href={l.href} label={l.label} variant="roll" />
                  </li>
                ))}
              </ul>
            </div>

            <div className="ft-col ft-col--services ft-rev" style={rev(380)}>
              <h3 className="ft-col-title">Services</h3>
              <ul>
                {SERVICES.map((l) => (
                  <li key={l.label}>
                    <RollLink href={l.href} label={l.label} variant="draw" />
                  </li>
                ))}
              </ul>
            </div>

            <div className="ft-col ft-col--follow ft-rev" style={rev(500)}>
              <h3 className="ft-col-title">Follow</h3>
              <ul>
                {SOCIAL.map((l) => (
                  <li key={l.label}>
                    <RollLink href={l.href} label={l.label} variant="arrow" />
                  </li>
                ))}
              </ul>
            </div>

            <div className="ft-col ft-col--projects3d ft-rev" style={rev(560)}>
              <h3 className="ft-col-title">View Our Projects in 3D</h3>
              <ul>
                {PROJECTS_3D.map((l) => (
                  <li key={l.label}>
                    <RollLink href={l.href} label={l.label} variant="arrow" />
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="ft-rule" style={rev(300)} />

        <div className="ft-contact">
          <div className="ft-contact-links">
            <p className="ft-eyebrow ft-rev" style={rev(200)}>
              Start a project
            </p>
            <div className="ft-rev" style={rev(280)}>
              <RollLink
                href={PHONE_HREF}
                label={PHONE}
                variant="roll"
                className="ft-big"
              />
            </div>
            <div className="ft-rev" style={rev(380)}>
              <RollLink
                href={`mailto:${EMAIL}`}
                label={EMAIL}
                variant="draw"
                className="ft-big"
              />
            </div>
          </div>

          <div className="ft-rev" style={rev(460)}>
            <Magnetic>
              <button
                type="button"
                className="ft-top-btn"
                onClick={goTop}
                onPointerEnter={setOrigin}
                aria-label="Back to top"
              >
                <svg className="ft-ring" viewBox="0 0 88 88" aria-hidden="true">
                  <circle className="ft-ring-track" cx="44" cy="44" r="42.5" />
                  <circle className="ft-ring-prog" cx="44" cy="44" r="42.5" />
                </svg>
                <svg
                  className="ft-arrow"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 20V5M5.5 11.5L12 5l6.5 6.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </Magnetic>
          </div>
        </div>

        <ContactBar />

        <div className="ft-rule" style={rev(400)} />

        <div className="ft-bottom ft-rev" style={rev(520)}>
          <span>© {year} SKS Groups. All rights reserved.</span>
          <span className="ft-bottom-tag">Construction · Design · Development</span>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================================
   STYLES
============================================================================ */
const CSS = `
  .ft {
    --bg: #0d0d0d;
    --ink: #D0D5D5;
    --sand: #AB9C89;
    --amber: #BA834B;
    --timber: #83542A;
    --forest: #4F3119;
    --line: rgba(208, 213, 213, 0.1);
    --ease: cubic-bezier(0.22, 1, 0.36, 1);
    --p: 0;
    --scroll: 0;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    width: 100%;
    background: var(--bg);
    color: var(--ink);
    border-top: 1px solid var(--line);
    font-family: var(--font-geist-sans), Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }

  .ft-grain {
    position: absolute;
    inset: 0;
    z-index: 5;
    pointer-events: none;
    mix-blend-mode: soft-light;
  }

  .ft-rev {
    opacity: 0;
    transform: translateY(24px);
    filter: blur(6px);
    transition:
      opacity 1s var(--ease) calc(var(--d, 0) * 1ms),
      transform 1s var(--ease) calc(var(--d, 0) * 1ms),
      filter 1s var(--ease) calc(var(--d, 0) * 1ms);
  }
  .is-in .ft-rev { opacity: 1; transform: none; filter: none; }

  .ft-rule {
    height: 1px;
    background: var(--line);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 1.5s var(--ease) calc(var(--d, 0) * 1ms);
  }
  .is-in .ft-rule { transform: scaleX(1); }

  .ft-marquee {
    position: relative;
    z-index: 2;
    overflow: hidden;
    padding: clamp(18px, 2.4vw, 32px) 0;
    border-bottom: 1px solid var(--line);
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
    mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
  }
  .ft-marquee-track {
    display: flex;
    width: max-content;
    animation: ft-marq 55s linear infinite;
    will-change: transform;
  }
  .ft-marquee:hover .ft-marquee-track { animation-play-state: paused; }
  @keyframes ft-marq { to { transform: translate3d(-50%, 0, 0); } }

  .ft-marquee-set { display: flex; flex-shrink: 0; }
  .ft-marquee-item {
    display: inline-flex;
    align-items: center;
    gap: clamp(20px, 3vw, 48px);
    padding-right: clamp(20px, 3vw, 48px);
    font-size: clamp(1.7rem, 4.2vw, 4rem);
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.04em;
    text-transform: uppercase;
    white-space: nowrap;
    color: transparent;
    -webkit-text-stroke: 1px rgba(208, 213, 213, 0.3);
    transition: color 0.4s ease, -webkit-text-stroke-color 0.4s ease;
  }
  .ft-marquee-item.is-fill {
    -webkit-text-stroke: 0;
    color: var(--sand);
  }
  .ft-marquee-item::after {
    content: '✦';
    font-size: 0.4em;
    color: var(--amber);
    -webkit-text-stroke: 0;
  }

  .ft-inner {
    position: relative;
    z-index: 2;
    max-width: 1700px;
    margin: 0 auto;
    padding: clamp(56px, 9vh, 110px) clamp(24px, 5vw, 80px) 0;
    transform: translate3d(0, calc((1 - var(--p)) * -56px), 0);
    will-change: transform;
  }

  .ft-top {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(48px, 7vw, 80px);
    padding-bottom: clamp(56px, 8vw, 104px);
  }
  @media (min-width: 1024px) {
    .ft-top {
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
      gap: clamp(40px, 6vw, 120px);
    }
  }

  .ft-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    margin: 0 0 28px;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--sand);
  }
  .ft-eyebrow::before {
    content: '';
    width: 36px;
    height: 1px;
    background: var(--timber);
  }

  .ft-headline {
    margin: 0;
    font-size: clamp(2.6rem, 5vw, 5.2rem);
    font-weight: 500;
    line-height: 0.98;
    letter-spacing: -0.045em;
    color: #fff;
  }
  .ft-hl-line { display: block; overflow: hidden; padding-bottom: 0.1em; }
  .ft-hl-in {
    display: block;
    transform: translateY(112%);
    transition: transform 1.2s var(--ease) calc(var(--d, 0) * 1ms);
  }
  .is-in .ft-hl-in { transform: none; }
  .ft-hl-accent { color: var(--sand); }

  .ft-lede {
    max-width: 420px;
    margin: 28px 0 0;
    font-size: 0.95rem;
    line-height: 1.8;
    color: rgba(208, 213, 213, 0.5);
  }

  .ft-cols {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 44px 24px;
    align-content: start;
  }
  .ft-col--follow { order: 2; }
  .ft-col--services { order: 3; grid-column: 1 / -1; }
  .ft-col--projects3d { order: 4; grid-column: 1 / -1; }

  @media (min-width: 640px) {
    .ft-cols {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 44px clamp(20px, 3vw, 48px);
    }
    .ft-col--follow, .ft-col--services { order: 0; grid-column: auto; }
    .ft-col--projects3d { order: 0; grid-column: 1 / -1; }
  }

  .ft-col-title {
    margin: 0 0 22px;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: var(--amber);
  }
  .ft-col ul {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  @media (min-width: 640px) {
    .ft-col.ft-col--projects3d ul {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 12px 28px;
    }
  }

  .ft-link {
    display: inline-block;
    color: rgba(208, 213, 213, 0.72);
    font-size: 0.95rem;
    text-decoration: none;
    transition: color 0.3s ease;
  }
  .ft-link:hover, .ft-link:focus-visible { color: #fff; }
  .ft-link:focus-visible { outline: 1px solid var(--amber); outline-offset: 4px; }

  .ft-roll {
    display: inline-flex;
    overflow: hidden;
    height: 1.45em;
    vertical-align: bottom;
  }
  .ft-roll-track {
    display: flex;
    flex-direction: column;
    transition: transform 0.55s var(--ease);
  }
  .ft-roll-track > span {
    display: block;
    height: 1.45em;
    line-height: 1.45em;
    white-space: nowrap;
  }
  .ft-roll-track > span:last-child { color: var(--amber); }
  .ft-link--roll:hover .ft-roll-track,
  .ft-link--roll:focus-visible .ft-roll-track { transform: translateY(-50%); }

  .ft-draw {
    position: relative;
    display: inline-block;
  }
  .ft-draw-text {
    display: inline-block;
    transition: transform 0.5s var(--ease), color 0.4s ease;
  }
  .ft-draw-line {
    position: absolute;
    left: 0;
    bottom: -2px;
    width: 100%;
    height: 1px;
    background: var(--amber);
    transform: scaleX(0);
    transform-origin: right center;
    transition: transform 0.55s var(--ease);
  }
  .ft-link--draw:hover .ft-draw-text,
  .ft-link--draw:focus-visible .ft-draw-text {
    transform: translateX(6px);
    color: #fff;
  }
  .ft-link--draw:hover .ft-draw-line,
  .ft-link--draw:focus-visible .ft-draw-line {
    transform: scaleX(1);
    transform-origin: left center;
  }

  .ft-arrow-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .ft-arrow-text {
    display: inline-block;
    transition: transform 0.45s var(--ease);
  }
  .ft-arrow-icon {
    opacity: 0;
    transform: translate(-6px, 6px);
    transition: opacity 0.4s ease, transform 0.5s var(--ease);
    color: var(--amber);
  }
  .ft-link--arrow:hover .ft-arrow-text,
  .ft-link--arrow:focus-visible .ft-arrow-text {
    transform: translateX(4px);
    color: #fff;
  }
  .ft-link--arrow:hover .ft-arrow-icon,
  .ft-link--arrow:focus-visible .ft-arrow-icon {
    opacity: 1;
    transform: translate(0, 0);
  }

  .ft-contact {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 36px;
    padding: clamp(40px, 6vw, 72px) 0;
  }
  .ft-contact-links { display: flex; flex-direction: column; min-width: 0; }
  .ft-contact-links .ft-eyebrow { margin-bottom: 18px; }
  .ft-big {
    display: block;
    color: #fff;
    font-size: clamp(1.5rem, 4.2vw, 3.8rem);
    font-weight: 500;
    letter-spacing: -0.035em;
  }
  .ft-big.ft-link--roll { font-size: inherit; }
  .ft-big.ft-link--draw .ft-draw-line { height: 2px; bottom: -4px; }

  .ft-mag { display: inline-block; padding: 30px; margin: -30px; }
  .ft-mag-in { will-change: transform; }

  .ft-top-btn {
    position: relative;
    display: grid;
    place-items: center;
    width: 88px;
    height: 88px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ink);
    cursor: pointer;
    overflow: hidden;
    transition: color 0.4s ease;
  }
  .ft-top-btn::before {
    content: '';
    position: absolute;
    left: var(--ox, 50%);
    top: var(--oy, 50%);
    width: 240%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--amber);
    transform: translate(-50%, -50%) scale(0);
    transition: transform 0.65s var(--ease);
  }
  .ft-top-btn:hover::before,
  .ft-top-btn:focus-visible::before { transform: translate(-50%, -50%) scale(1); }
  .ft-top-btn:hover, .ft-top-btn:focus-visible { color: #101213; outline: none; }

  .ft-ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
    z-index: 1;
  }
  .ft-ring circle { fill: none; stroke-width: 1.5; }
  .ft-ring-track { stroke: rgba(208, 213, 213, 0.16); }
  .ft-ring-prog {
    stroke: var(--amber);
    stroke-linecap: round;
    stroke-dasharray: 267;
    stroke-dashoffset: calc(267 * (1 - var(--scroll, 0)));
  }
  .ft-arrow { position: relative; z-index: 2; transition: transform 0.5s var(--ease); }
  .ft-top-btn:hover .ft-arrow { transform: translateY(-3px); }

  .ft-form {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 18px clamp(16px, 3vw, 32px);
    padding: clamp(28px, 4vw, 44px) 0 clamp(8px, 1vw, 16px);
  }

  .ft-form-field {
    position: relative;
    flex: 1 1 200px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ft-form-label {
    font-size: 0.62rem;
    font-weight: 700;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: var(--sand);
  }

  .ft-form-input {
    width: 100%;
    padding: 10px 2px 12px;
    background: transparent;
    border: 0;
    border-bottom: 1px solid rgba(208, 213, 213, 0.22);
    color: #fff;
    font-size: clamp(0.95rem, 1.6vw, 1.15rem);
    font-family: inherit;
    letter-spacing: -0.01em;
    outline: none;
    border-radius: 0;
    transition: border-color 0.35s ease, box-shadow 0.35s ease;
    appearance: none;
  }
  .ft-form-input::placeholder { color: rgba(208, 213, 213, 0.32); }
  .ft-form-input:hover { border-bottom-color: rgba(208, 213, 213, 0.42); }
  .ft-form-input:focus {
    border-bottom-color: var(--amber);
    box-shadow: 0 1px 0 0 var(--amber);
  }

  .ft-form-btn {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    flex: 0 0 auto;
    padding: 12px 22px;
    background: transparent;
    border: 1px solid rgba(208, 213, 213, 0.28);
    border-radius: 999px;
    color: var(--ink);
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    white-space: nowrap;
    transition: color 0.35s ease, border-color 0.35s ease, background 0.35s ease, transform 0.35s var(--ease);
  }
  .ft-form-btn svg { transition: transform 0.4s var(--ease); }
  .ft-form-btn:hover,
  .ft-form-btn:focus-visible {
    background: var(--amber);
    border-color: var(--amber);
    color: #101213;
    transform: translateY(-2px);
    outline: none;
  }
  .ft-form-btn:hover svg,
  .ft-form-btn:focus-visible svg { transform: translateX(3px); }
  .ft-form-btn:active { transform: translateY(0); }

  .ft-bottom {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 32px;
    padding: 26px 0 clamp(28px, 4vw, 44px);
    font-size: 0.78rem;
    color: rgba(208, 213, 213, 0.4);
  }
  .ft-bottom-tag {
    letter-spacing: 0.18em;
    text-transform: uppercase;
    font-size: 0.68rem;
  }

  @media (max-width: 640px) {
    .ft-top-btn { width: 72px; height: 72px; }
    .ft-contact { align-items: flex-start; }
    .ft-form-btn { width: 100%; justify-content: center; }
  }

  @media (prefers-reduced-motion: reduce) {
    .ft *, .ft *::before, .ft *::after {
      animation: none !important;
      transition: none !important;
    }
    .ft-rev { opacity: 1 !important; transform: none !important; filter: none !important; }
    .ft-rule { transform: none !important; }
    .ft-hl-in { transform: none !important; }
    .ft-inner { transform: none !important; }
  }
`;