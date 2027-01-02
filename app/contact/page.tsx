'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

/* ============================================================================
   CONTENT & CONSTANTS
============================================================================ */
const CONTACTS = [
  {
    name: 'Kishore',
    phone: '+91 98940 46930',
    href: 'tel:+919894046930',
  },
  {
    name: 'Selva Kumar',
    phone: '+91 73973 31299',
    href: 'tel:+917397331299',
  },
  {
    name: 'Sherif',
    phone: '+91 99628 19789',
    href: 'tel:+919962819789',
  },
];

const EMAIL = 'sksgroupinfra@gmail.com';
const ADDRESS_LINES = [
  'No. 31/A, Sadaiyappa Valla Street,',
  'Kil Ayanampakkam, Maduravoyal,',
  'Tiruvallur, Tamil Nadu – 600 095',
];
const LOCATION_HREF = 'https://maps.app.goo.gl/fykXTEDxZTCyjjyx9';

const SOCIAL = [
  { label: 'WhatsApp', href: 'https://wa.me/919962819789' },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/sksgroupinfra?gwpx=bmg0M2JraHk5cms0',
  },
  // { label: 'LinkedIn', href: '#' }, 
  // linked in link needed 
];

const sksTexture = `url("data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="5" seed="11" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#noise)" opacity="1" />
  </svg>
`)}")`;

const rev = (delayMs: number) => ({ '--d': delayMs }) as CSSProperties;

/* ============================================================================
   INTERACTIVE LINK (Matches Footer.tsx draw & arrow links)
============================================================================ */
function ContactLink({
  href,
  label,
  variant = 'arrow',
  className = '',
}: {
  href: string;
  label: string;
  variant?: 'draw' | 'arrow';
  className?: string;
}) {
  const inner =
    variant === 'draw' ? (
      <span className="ct-draw">
        <span className="ct-draw-text">{label}</span>
        <span className="ct-draw-line" aria-hidden="true" />
      </span>
    ) : (
      <span className="ct-arrow-link">
        <span className="ct-arrow-text">{label}</span>
        <svg
          className="ct-arrow-icon"
          width="13"
          height="13"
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

  const cls = `ct-link ct-link--${variant} ${className}`;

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

/* ============================================================================
   CONTACT PAGE
============================================================================ */
export default function Contact() {
  const [mounted, setMounted] = useState(false);
  const [callCursorVisible, setCallCursorVisible] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    message: string;
    type: 'success' | 'error' | null;
  }>({
    message: '',
    type: null,
  });

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!callCursorVisible) return;
    const hideOnScroll = () => setCallCursorVisible(false);
    window.addEventListener('scroll', hideOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', hideOnScroll);
  }, [callCursorVisible]);

  const moveCallCursor = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse' || !cursorRef.current) return;
    cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  };

  const handlePhoneEnter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse') return;
    moveCallCursor(e);
    setCallCursorVisible(true);
  };

  const handlePhoneLeave = () => {
    setCallCursorVisible(false);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormStatus({ message: '', type: null });

    try {
      // Replace with your API endpoint when ready
      console.log('Contact inquiry:', formData);
      await new Promise((resolve) => setTimeout(resolve, 1200));

      setFormStatus({
        message: "Message received — we'll get back to you within 24 hours.",
        type: 'success',
      });
      setFormData({
        name: '',
        phone: '',
        email: '',
        subject: '',
        message: '',
      });
    } catch {
      setFormStatus({
        message: 'Something went wrong. Please try again or call us directly.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative w-full min-h-screen bg-[#080706] text-[#D0D5D5]">
      {/* ── Global Architectural Grid Texture (Exact match to app/page.tsx) ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(201,160,61,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(201,160,61,0.025) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      />

      {/* ── Global SVG Noise Texture (Exact match to app/page.tsx) ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-1"
        style={{
          backgroundImage: sksTexture,
          backgroundRepeat: 'repeat',
          backgroundSize: '120px 120px',
          opacity: 0.16,
          mixBlendMode: 'screen',
          filter: 'contrast(140%) brightness(75%)',
        }}
      />

      {/* ── Desktop "Call Now" Cursor Badge ── */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className={`ct-call-cursor ${callCursorVisible ? 'is-visible' : ''}`}
      >
        <span className="ct-call-cursor-pill">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Call now</span>
        </span>
      </div>

      {/* ── Page Content ── */}
      <section className={`ct relative z-10 ${mounted ? 'is-in' : ''}`}>
        <style>{CSS}</style>

        <div className="ct-inner">
          {/* HERO */}
          <header className="ct-hero">
            <div className="ct-hero-left">
              <p className="ct-eyebrow ct-rev" style={rev(60)}>
                Get in touch
              </p>

              <h1 className="ct-headline">
                <span className="ct-hl-line">
                  <span className="ct-hl-in" style={rev(140)}>
                    Let&apos;s build something
                  </span>
                </span>
                <span className="ct-hl-line">
                  <span className="ct-hl-in ct-hl-accent" style={rev(260)}>
                    together.
                  </span>
                </span>
              </h1>
            </div>

            <div className="ct-hero-right ct-rev" style={rev(340)}>
              <p className="ct-lede">
                Transform your vision into infrastructure reality with SKS
                Groups — architecture, turnkey construction, and handover under
                one roof across Chennai and India.
              </p>

              <div className="ct-availability">
                <span className="ct-dot" aria-hidden="true" />
                <span>Accepting new projects, <br className="md:hidden"/>We usually reply within 24h</span>
              </div>
            </div>
          </header>

          <div className="ct-rule" style={rev(220)} />

          {/* MAIN SPLIT (Mobile: Form first, Info second | Desktop: Info left, Form right) */}
          <div className="ct-split">
            {/* DIRECT CONTACTS & OFFICE INFO */}
            <aside className="ct-info">
              <div className="ct-info-block ct-rev" style={rev(280)}>
                <p className="ct-eyebrow">Direct lines</p>

                <ul className="ct-people-list">
                  {CONTACTS.map((person) => (
                    <li key={person.name} className="ct-person-item">
                      <a
                        href={person.href}
                        className="ct-person-row"
                        onPointerEnter={handlePhoneEnter}
                        onPointerMove={moveCallCursor}
                        onPointerLeave={handlePhoneLeave}
                      >
                        <span className="ct-person-name">{person.name}</span>
                        <span className="ct-person-phone">{person.phone}</span>
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="ct-email-wrap">
                  <span className="ct-meta-label">Email</span>
                  <ContactLink
                    href={`mailto:${EMAIL}`}
                    label={EMAIL}
                    variant="draw"
                    className="ct-email-link"
                  />
                </div>
              </div>

              <div className="ct-rule ct-rule--sub" style={rev(340)} />

              <div className="ct-meta-grid ct-rev" style={rev(380)}>
                <div className="ct-meta-block">
                  <h2 className="ct-col-title">Office</h2>
                  <address className="ct-address">
                    {ADDRESS_LINES.map((line) => (
                      <span key={line} className="ct-address-line">
                        {line}
                      </span>
                    ))}
                  </address>
                  <div className="ct-meta-action">
                    <ContactLink
                      href={LOCATION_HREF}
                      label="Open in Maps"
                      variant="arrow"
                    />
                  </div>
                </div>

                <div className="ct-meta-block">
                  <h2 className="ct-col-title">Hours</h2>
                  <p className="ct-meta-value">Mon – Sat</p>
                  <p className="ct-meta-sub">9:00 AM – 7:00 PM IST</p>
                </div>
              </div>

              <div className="ct-rule ct-rule--sub" style={rev(420)} />

              <div className="ct-social-block ct-rev" style={rev(460)}>
                <h2 className="ct-col-title">Connect</h2>
                <ul className="ct-social-list">
                  {SOCIAL.map((item) => (
                    <li key={item.label}>
                      <ContactLink
                        href={item.href}
                        label={item.label}
                        variant="arrow"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* PROJECT FORM */}
            <div className="ct-form-wrap ct-rev" style={rev(240)}>
              <div className="ct-form-head">
                <p className="ct-eyebrow">Send a message</p>
                <h2 className="ct-form-title">Start your inquiry</h2>
                <p className="ct-form-sub">
                  Fill in the fields below and our team will reach out to
                  discuss your project scope and timeline.
                </p>
              </div>

              <form className="ct-form" onSubmit={handleSubmit}>
                <div className="ct-form-row">
                  <div className="ct-field">
                    <label htmlFor="ct-name" className="ct-form-label">
                      Full name <span className="ct-req">*</span>
                    </label>
                    <input
                      id="ct-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className="ct-input"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="ct-field">
                    <label htmlFor="ct-phone" className="ct-form-label">
                      Phone number <span className="ct-req">*</span>
                    </label>
                    <input
                      id="ct-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+91 00000 00000"
                      className="ct-input"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="ct-form-row">
                  <div className="ct-field">
                    <label htmlFor="ct-email" className="ct-form-label">
                      Email address <span className="ct-req">*</span>
                    </label>
                    <input
                      id="ct-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="ct-input"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="ct-field">
                    <label htmlFor="ct-subject" className="ct-form-label">
                      Subject <span className="ct-req">*</span>
                    </label>
                    <input
                      id="ct-subject"
                      name="subject"
                      type="text"
                      placeholder="e.g. Residential build, renovation, quote"
                      className="ct-input"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="ct-field">
                  <label htmlFor="ct-message" className="ct-form-label">
                    Project details <span className="ct-req">*</span>
                  </label>
                  <textarea
                    id="ct-message"
                    name="message"
                    rows={6}
                    placeholder="Type your message here — share your site location, approximate area, and expected timeline..."
                    className="ct-input ct-textarea"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ct-form-footer">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="ct-submit-btn"
                  >
                    {isSubmitting ? (
                      <>
                        <span>Sending message</span>
                        <span className="ct-spinner" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span>Send message</span>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M5 12h14M13 6l6 6-6 6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </>
                    )}
                  </button>

                  <p className="ct-form-note">
                    Or call us directly —{' '}
                    <a href={CONTACTS[0].href} className="ct-inline-link">
                      {CONTACTS[0].name}
                    </a>
                    ,{' '}
                    <a href={CONTACTS[1].href} className="ct-inline-link">
                      {CONTACTS[1].name}
                    </a>
                    , or{' '}
                    <a href={CONTACTS[2].href} className="ct-inline-link">
                      {CONTACTS[2].name}
                    </a>
                    .
                  </p>
                </div>

                {formStatus.message && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`ct-status ct-status--${formStatus.type}`}
                  >
                    {formStatus.message}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ============================================================================
   SCOPED STYLES (Synced with Footer.tsx design tokens & motion language)
============================================================================ */
const CSS = `
  .ct {
    --ink: #D0D5D5;
    --sand: #AB9C89;
    --amber: #BA834B;
    --timber: #83542A;
    --line: rgba(208, 213, 213, 0.1);
    --field-bg: rgba(15, 14, 13, 0.88);
    --field-border: rgba(208, 213, 213, 0.17);
    --field-border-hover: rgba(208, 213, 213, 0.28);
    --field-border-focus: rgba(208, 213, 213, 0.36);
    --ease: cubic-bezier(0.22, 1, 0.36, 1);
    width: 100%;
    overflow-x: clip;
    color: var(--ink);
    font-family: var(--font-geist-sans), Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }

  /* ── Desktop "Call Now" Cursor ── */
  .ct-call-cursor {
    display: none;
  }
  @media (hover: hover) and (pointer: fine) {
    .ct-call-cursor {
      display: block;
      position: fixed;
      top: 0;
      left: 0;
      z-index: 60;
      pointer-events: none;
      will-change: transform;
    }

    .ct-call-cursor-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 14px;
      border-radius: 999px;
      background: #141311;
      border: 1px solid rgba(208, 213, 213, 0.24);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
      color: #fff;
      font-family: var(--font-geist-sans), Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      white-space: nowrap;
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.84);
      transition:
        opacity 0.2s ease,
        transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .ct-call-cursor-pill svg {
      color: #BA834B;
      flex-shrink: 0;
    }

    .ct-call-cursor.is-visible .ct-call-cursor-pill {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  }

  .ct-inner {
    max-width: 1700px;
    margin: 0 auto;
    padding: 112px 20px 88px;
  }

  /* ── Entrance animations ── */
  .ct-rev {
    opacity: 0;
    transform: translateY(22px);
    filter: blur(6px);
    transition:
      opacity 0.95s var(--ease) calc(var(--d, 0) * 1ms),
      transform 0.95s var(--ease) calc(var(--d, 0) * 1ms),
      filter 0.95s var(--ease) calc(var(--d, 0) * 1ms);
  }
  .is-in .ct-rev {
    opacity: 1;
    transform: none;
    filter: none;
  }

  .ct-rule {
    height: 1px;
    width: 100%;
    background: var(--line);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 1.4s var(--ease) calc(var(--d, 0) * 1ms);
  }
  .is-in .ct-rule {
    transform: scaleX(1);
  }
  .ct-rule--sub {
    margin: 32px 0;
  }

  /* ── Eyebrow & Display Type ── */
  .ct-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 18px;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--sand);
  }
  .ct-eyebrow::before {
    content: '';
    width: 32px;
    height: 1px;
    background: var(--timber);
    flex-shrink: 0;
  }

  .ct-hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
    padding-bottom: 44px;
    align-items: end;
  }

  .ct-headline {
    margin: 0;
    font-size: clamp(2.5rem, 10.5vw, 3.4rem);
    font-weight: 500;
    line-height: 0.98;
    letter-spacing: -0.045em;
    color: #fff;
  }
  .ct-hl-line {
    display: block;
    overflow: hidden;
    padding-bottom: 0.08em;
  }
  .ct-hl-in {
    display: block;
    transform: translateY(112%);
    transition: transform 1.15s var(--ease) calc(var(--d, 0) * 1ms);
  }
  .is-in .ct-hl-in {
    transform: none;
  }
  .ct-hl-accent {
    color: var(--sand);
  }

  .ct-lede {
    margin: 0;
    max-width: 460px;
    font-size: 0.96rem;
    line-height: 1.78;
    color: rgba(208, 213, 213, 0.58);
  }

  .ct-availability {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-top: 22px;
    font-size: 0.72rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(208, 213, 213, 0.68);
  }
  .ct-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--amber);
    box-shadow: 0 0 0 4px rgba(186, 131, 75, 0.16);
    flex-shrink: 0;
  }

  /* ── Split Layout (Mobile first: Form comes first, Info second) ── */
  .ct-split {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 48px;
    padding-top: 40px;
    align-items: start;
  }

  .ct-form-wrap {
    order: 1;
    display: flex;
    flex-direction: column;
  }

  .ct-info {
    order: 2;
    display: flex;
    flex-direction: column;
    padding-top: 44px;
    border-top: 1px solid var(--line);
  }

  /* ── Direct People & Info ── */
  .ct-people-list {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--line);
  }

  .ct-person-item {
    border-bottom: 1px solid var(--line);
  }

  .ct-person-row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px 16px;
    padding: 16px 2px;
    text-decoration: none;
    color: #fff;
    transition: opacity 0.25s ease;
  }
  .ct-person-row:focus-visible {
    outline: 1px solid var(--amber);
    outline-offset: 4px;
  }

  .ct-person-name {
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--sand);
    transition: color 0.25s ease;
  }

  .ct-person-phone {
    font-size: clamp(1.15rem, 5vw, 1.45rem);
    font-weight: 500;
    letter-spacing: -0.025em;
    color: #fff;
    font-variant-numeric: tabular-nums;
    transition: color 0.25s ease;
  }

  @media (hover: hover) and (pointer: fine) {
    .ct-person-row {
      cursor: none;
    }
    .ct-person-row:hover .ct-person-name {
      color: #fff;
    }
    .ct-person-row:hover .ct-person-phone {
      color: var(--amber);
    }
  }

  .ct-email-wrap {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    margin-top: 26px;
    min-width: 0;
  }

  .ct-meta-label {
    font-size: 0.64rem;
    font-weight: 700;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: rgba(171, 156, 137, 0.78);
  }

  .ct-email-link {
    color: #fff;
    font-size: clamp(1.1rem, 4.8vw, 1.4rem);
    font-weight: 500;
    letter-spacing: -0.025em;
    overflow-wrap: anywhere;
  }

  .ct-col-title {
    margin: 0 0 12px;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: var(--amber);
  }

  .ct-meta-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }

  .ct-address {
    font-style: normal;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ct-address-line {
    font-size: 0.94rem;
    line-height: 1.55;
    color: rgba(255, 255, 255, 0.88);
  }

  .ct-meta-value {
    margin: 0;
    font-size: 0.98rem;
    font-weight: 500;
    color: #fff;
    line-height: 1.45;
  }

  .ct-meta-sub {
    margin: 4px 0 0;
    font-size: 0.86rem;
    line-height: 1.6;
    color: rgba(208, 213, 213, 0.52);
  }

  .ct-meta-action {
    margin-top: 14px;
  }

  .ct-social-list {
    display: flex;
    flex-wrap: wrap;
    gap: 14px 28px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* ── Draw & Arrow Links ── */
  .ct-link {
    display: inline-block;
    color: rgba(208, 213, 213, 0.78);
    font-size: 0.95rem;
    text-decoration: none;
    transition: color 0.3s ease;
    max-width: 100%;
  }
  .ct-link:hover,
  .ct-link:focus-visible {
    color: #fff;
  }
  .ct-link:focus-visible {
    outline: 1px solid var(--amber);
    outline-offset: 4px;
  }

  .ct-draw {
    position: relative;
    display: inline-block;
  }
  .ct-draw-text {
    display: inline-block;
    transition: transform 0.5s var(--ease), color 0.4s ease;
  }
  .ct-draw-line {
    position: absolute;
    left: 0;
    bottom: -3px;
    width: 100%;
    height: 1.5px;
    background: var(--amber);
    transform: scaleX(0);
    transform-origin: right center;
    transition: transform 0.55s var(--ease);
  }
  @media (hover: hover) {
    .ct-link--draw:hover .ct-draw-text,
    .ct-link--draw:focus-visible .ct-draw-text {
      transform: translateX(6px);
      color: #fff;
    }
    .ct-link--draw:hover .ct-draw-line,
    .ct-link--draw:focus-visible .ct-draw-line {
      transform: scaleX(1);
      transform-origin: left center;
    }
  }

  .ct-arrow-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .ct-arrow-text {
    display: inline-block;
    transition: transform 0.45s var(--ease);
  }
  .ct-arrow-icon {
    color: var(--amber);
    opacity: 0.78;
    transition: opacity 0.4s ease, transform 0.5s var(--ease);
  }
  @media (hover: hover) {
    .ct-arrow-icon {
      opacity: 0;
      transform: translate(-6px, 6px);
    }
    .ct-link--arrow:hover .ct-arrow-text,
    .ct-link--arrow:focus-visible .ct-arrow-text {
      transform: translateX(4px);
      color: #fff;
    }
    .ct-link--arrow:hover .ct-arrow-icon,
    .ct-link--arrow:focus-visible .ct-arrow-icon {
      opacity: 1;
      transform: translate(0, 0);
    }
  }

  /* ── Form (Lower transparency, completely plain/neutral focus state) ── */
  .ct-form-head {
    margin-bottom: 34px;
  }

  .ct-form-title {
    margin: 0 0 12px;
    font-size: clamp(1.65rem, 6vw, 2.35rem);
    font-weight: 500;
    letter-spacing: -0.035em;
    line-height: 1.1;
    color: #fff;
  }

  .ct-form-sub {
    margin: 0;
    max-width: 560px;
    font-size: 0.96rem;
    line-height: 1.75;
    color: rgba(208, 213, 213, 0.56);
  }

  .ct-form {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .ct-form-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }

  .ct-field {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .ct-form-label {
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--sand);
  }

  .ct-req {
    color: rgba(208, 213, 213, 0.45);
    margin-left: 2px;
  }

  /* More opaque dark boxes; plain neutral styling while focused/typing */
  .ct-input {
    width: 100%;
    min-height: 56px;
    padding: 15px 18px;
    background: var(--field-bg);
    border: 1px solid var(--field-border);
    border-radius: 10px;
    color: #fff;
    font-size: 1rem;
    font-family: inherit;
    letter-spacing: -0.01em;
    outline: none;
    appearance: none;
    cursor: text;
    caret-color: #fff;
    transition: border-color 0.2s ease;
  }
  .ct-input::placeholder {
    color: rgba(208, 213, 213, 0.42);
  }
  .ct-input:hover {
    border-color: var(--field-border-hover);
  }
  .ct-input:focus {
    background: var(--field-bg);
    border-color: var(--field-border-focus);
    box-shadow: none;
    outline: none;
  }

  .ct-textarea {
    resize: vertical;
    min-height: 164px;
    padding-top: 16px;
    line-height: 1.7;
  }

  .ct-form-footer {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 18px;
    padding-top: 10px;
  }

  /* Kept identical amber-accent submit button */
  .ct-submit-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 56px;
    padding: 16px 34px;
    background: rgba(186, 131, 75, 0.1);
    border: 1px solid rgba(186, 131, 75, 0.55);
    border-radius: 999px;
    color: #fff;
    font-family: inherit;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: pointer;
    white-space: nowrap;
    transition:
      color 0.35s ease,
      border-color 0.35s ease,
      background 0.35s ease,
      transform 0.35s var(--ease);
  }
  .ct-submit-btn svg {
    transition: transform 0.4s var(--ease);
  }
  .ct-submit-btn:hover:not(:disabled),
  .ct-submit-btn:focus-visible:not(:disabled) {
    background: var(--amber);
    border-color: var(--amber);
    color: #101213;
    transform: translateY(-2px);
    outline: none;
  }
  .ct-submit-btn:hover:not(:disabled) svg,
  .ct-submit-btn:focus-visible:not(:disabled) svg {
    transform: translateX(4px);
  }
  .ct-submit-btn:active:not(:disabled) {
    transform: translateY(0);
  }
  .ct-submit-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .ct-spinner {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.35);
    border-top-color: currentColor;
    animation: ct-spin 0.75s linear infinite;
  }
  @keyframes ct-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .ct-form-note {
    margin: 0;
    font-size: 0.86rem;
    line-height: 1.6;
    color: rgba(208, 213, 213, 0.48);
    text-align: center;
  }
  .ct-inline-link {
    color: var(--sand);
    text-decoration: none;
    border-bottom: 1px solid rgba(171, 156, 137, 0.38);
    transition: color 0.3s ease, border-color 0.3s ease;
  }
  .ct-inline-link:hover {
    color: #fff;
    border-bottom-color: var(--amber);
  }

  .ct-status {
    padding: 16px 20px;
    border-left: 2px solid var(--amber);
    border-radius: 0 8px 8px 0;
    background: rgba(186, 131, 75, 0.08);
    font-size: 0.92rem;
    line-height: 1.6;
    color: var(--ink);
  }
  .ct-status--error {
    border-left-color: #d96b6b;
    background: rgba(217, 107, 107, 0.08);
    color: #f3b5b5;
  }

  /* ==========================================================================
     TABLET (640px – 1023px)
  ========================================================================== */
  @media (min-width: 640px) {
    .ct-inner {
      padding: 132px 40px 108px;
    }

    .ct-eyebrow {
      gap: 14px;
      margin-bottom: 22px;
    }
    .ct-eyebrow::before {
      width: 36px;
    }

    .ct-hero {
      gap: 32px;
      padding-bottom: 56px;
    }

    .ct-headline {
      font-size: clamp(3.2rem, 7vw, 4.6rem);
    }

    .ct-split {
      gap: 56px;
      padding-top: 52px;
    }

    .ct-info {
      padding-top: 52px;
    }

    .ct-person-row {
      padding: 18px 2px;
    }

    .ct-person-phone {
      font-size: clamp(1.3rem, 2.8vw, 1.55rem);
    }

    .ct-email-link {
      font-size: clamp(1.25rem, 2.6vw, 1.5rem);
    }

    .ct-meta-grid {
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
      gap: 28px 32px;
    }

    .ct-form {
      gap: 28px;
    }

    .ct-form-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px 26px;
    }

    .ct-input {
      min-height: 58px;
      padding: 16px 20px;
      font-size: 1.05rem;
    }

    .ct-textarea {
      min-height: 178px;
    }

    .ct-form-footer {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }

    .ct-form-note {
      text-align: right;
    }
  }

  /* ==========================================================================
     DESKTOP / PC (1024px+)
  ========================================================================== */
  @media (min-width: 1024px) {
    .ct-inner {
      padding: clamp(140px, 16vh, 180px) clamp(48px, 5vw, 80px) clamp(104px, 12vh, 152px);
    }

    .ct-hero {
      grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
      gap: clamp(40px, 5vw, 88px);
      padding-bottom: clamp(56px, 7vh, 84px);
    }

    .ct-headline {
      font-size: clamp(3.8rem, 5.4vw, 5.8rem);
    }

    .ct-hero-right {
      padding-bottom: 8px;
    }

    .ct-split {
      grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
      gap: 0;
      padding-top: clamp(56px, 7vh, 84px);
    }

    .ct-info {
      order: 1;
      position: sticky;
      top: 112px;
      padding-top: 0;
      padding-right: clamp(36px, 4.5vw, 76px);
      border-top: 0;
    }

    .ct-rule--sub {
      margin: 36px 0;
    }

    .ct-person-phone {
      font-size: clamp(1.2rem, 1.55vw, 1.55rem);
    }

    .ct-email-link {
      font-size: clamp(1.15rem, 1.45vw, 1.45rem);
    }

    .ct-form-wrap {
      order: 2;
      padding-top: 0;
      padding-left: clamp(40px, 5vw, 84px);
      border-top: 0;
      border-left: 1px solid var(--line);
    }

    .ct-form-head {
      margin-bottom: 40px;
    }

    .ct-form {
      gap: 30px;
    }

    .ct-form-row {
      gap: 28px;
    }

    .ct-input {
      min-height: 60px;
      padding: 17px 22px;
      font-size: 1.08rem;
      border-radius: 12px;
    }

    .ct-textarea {
      min-height: 192px;
    }

    .ct-submit-btn {
      min-height: 58px;
      padding: 16px 38px;
      font-size: 0.84rem;
    }
  }

  /* ==========================================================================
     WIDE SCREENS (1440px+)
  ========================================================================== */
  @media (min-width: 1440px) {
    .ct-input {
      min-height: 64px;
      padding: 18px 24px;
      font-size: 1.12rem;
    }

    .ct-textarea {
      min-height: 210px;
    }
  }

  /* ── Reduced motion ── */
  @media (prefers-reduced-motion: reduce) {
    .ct *,
    .ct *::before,
    .ct *::after {
      animation: none !important;
      transition: none !important;
    }
    .ct-rev {
      opacity: 1 !important;
      transform: none !important;
      filter: none !important;
    }
    .ct-rule,
    .ct-hl-in {
      transform: none !important;
    }
  }
`;