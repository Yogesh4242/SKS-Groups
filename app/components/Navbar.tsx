//Navbar
"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Montserrat, Plus_Jakarta_Sans } from "next/font/google";

// Plus Jakarta Sans offers a clean, modern, geometric-humanist feel
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const links = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showPhone, setShowPhone] = useState(true);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const runCycle = (isPhoneCycle: boolean) => {
      setShowPhone(isPhoneCycle);
      timeoutId = setTimeout(() => runCycle(!isPhoneCycle), isPhoneCycle ? 8000 : 4000);
    };

    timeoutId = setTimeout(() => runCycle(false), 8000);
    return () => clearTimeout(timeoutId);
  }, []);

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const handleLinkClick = () => setIsMobileMenuOpen(false);

  const BrandLogo = ({ isMobile = false }) => (
    <Link href="/" className={`brand-logo ${isMobile ? "mobile-logo" : ""}`}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100" width="80" height="40">
        <text
          x="165"
          y="77"
          fontFamily={"Montserrat"}
          fontSize="80"
          fontWeight="500"
          letterSpacing="4"
          textAnchor="middle"
          fill="currentColor"
        >
          SKS
        </text>
      </svg>
    </Link>
  );

  return (
    <div className={`navbar-container ${plusJakarta.className}`} >
      {/* --- DESKTOP NAV PILL --- */}
      <nav className="navbar-wrapper desktop-only opacity-80 hover:opacity-100 transition-opacity duration-300">
        <BrandLogo />

        <ul className="navbar-track">
          {links.map(({ label, href }) => {
            const isActive = pathname === href;
            return (
              <li key={label}>
                <Link href={href} className={`nav-item ${isActive ? "nav-item--active" : ""}`}>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="cta-wrapper">
          <div className="cta-inner">
            <a href="tel:+919962819789" className={`cta-text ${showPhone ? "visible" : "hidden-up"}`}>
              +91 99628 19789
            </a>
            <a href="mailto:sksgroupinfra@gmail.com" className={`cta-text ${!showPhone ? "visible" : "hidden-down"}`}>
              sksgroupinfra@gmail.com
            </a>
          </div>
        </div>
      </nav>

      {/* --- MOBILE LOGO & TOGGLE --- */}
      {/* <BrandLogo isMobile={true} /> */}

      <button
        className={`mobile-toggle ${isMobileMenuOpen ? "mobile-toggle--open" : ""}`}
        onClick={toggleMenu}
        aria-label="Toggle Menu"
        aria-expanded={isMobileMenuOpen}
      >
        <div className="hamburger-lines">
          <span className={`line line-1 ${isMobileMenuOpen ? "open" : ""}`} />
          <span className={`line line-2 ${isMobileMenuOpen ? "open" : ""}`} />
          <span className={`line line-3 ${isMobileMenuOpen ? "open" : ""}`} />
        </div>
      </button>

      {/* --- MOBILE OVERLAY --- */}
      <div className={`mobile-overlay ${isMobileMenuOpen ? "mobile-overlay--open" : ""}`}>
        <ul className="mobile-menu-track">
          {links.map(({ label, href }, index) => {
            const isActive = pathname === href;
            return (
              <li key={label} style={{ "--delay": `${index * 0.06}s` } as React.CSSProperties}>
                <Link
                  href={href}
                  onClick={handleLinkClick}
                  className={`mobile-nav-item ${isActive ? "mobile-nav-item--active" : ""}`}
                >
                  {label}
                </Link>
              </li>
            );
          })}

          <li
            style={{ "--delay": `${links.length * 0.06}s` } as React.CSSProperties}
            className="mobile-cta-container"
          >
            <div className="cta-wrapper cta-wrapper--mobile">
              <div className="cta-inner">
                <a href="tel:+918190923665" className={`cta-text ${showPhone ? "visible" : "hidden-up"}`}>
                  +91 81909 23665
                </a>
                <a href="mailto:contact.sksgroups.net" className={`cta-text ${!showPhone ? "visible" : "hidden-down"}`}>
                  contact.sksgroups.net
                </a>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <style>{`
        .navbar-container {
          --charcoal: #101213;   /* canvas */
          --graphite: #222323;   /* raised surface: pill, toggle */
          --slate: #35393B;      /* hover / pressed surface */
          --steel: #4E5355;      /* hairlines, borders */
          --mist-grey: #6C7378;  /* resting dividers */
          --forest: #4F3119;     /* shadow tint, deepest accent */
          --timber: #83542A;     /* accent hover / pressed */
          --amber: #BA834B;      /* the single interactive signal */
          --fog: #959EA3;        /* secondary text */
          --mist-white: #D0D5D5; /* primary text */

          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 1000;
          display: flex;
          justify-content: flex-start;
          padding-top: 28px;
          padding-right: 30px;
          pointer-events: none;
        }

        /* Floating pill: a raised surface one step lighter than the canvas */
        .navbar-wrapper {
          pointer-events: auto;
          display: inline-flex;
          align-items: center;
          background: var(--graphite);
          border-radius: 999px;
          padding: 5px;
          border: 1px solid rgba(208, 213, 213, 0.08);
          box-shadow: 0 14px 30px rgba(16, 18, 19, 0.5);
        }

         .navbar-wrapper {
          position: absolute;
          right: 30px; /* change this */
          top: 28px;
        }

        .brand-logo {
          display: flex;
          align-items: center;
          color: var(--mist-white);
          text-decoration: none;
          padding: 2px 14px 0 10px;
          margin-right: 8px;
          border-right: 1px solid rgba(186, 131, 75, 0.25);
          transition: opacity 0.2s ease;
        }

        .brand-logo:hover {
          opacity: 0.75;
        }

        .navbar-track {
          display: flex;
          align-items: center;
          gap: 2px;
          list-style: none;
          margin: 0 16px 0 0;
          padding: 0;
        }

        .nav-item {
          position: relative;
          font-size: 13px;
          font-weight: 500;
          color: var(--fog);
          text-decoration: none;
          padding: 8px 16px;
          white-space: nowrap;
          display: block;
          letter-spacing: 0.01em;
          transition: color 0.25s ease;
        }

        /* Amber underline is the one recurring signal for "interactive / current" */
        .nav-item::after {
          content: "";
          position: absolute;
          left: 16px;
          right: 16px;
          bottom: 3px;
          height: 1px;
          background: var(--amber);
          transform: scaleX(0);
          transform-origin: center;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .nav-item:hover {
          color: var(--mist-white);
        }

        .nav-item:hover::after {
          transform: scaleX(1);
        }

        .nav-item--active {
          color: var(--mist-white);
          font-weight: 600;
        }

        .nav-item--active::after {
          transform: scaleX(1);
        }

        /* CTA is the one bold accent moment: solid amber, everything else stays quiet */
        .cta-wrapper {
          width: 190px;
          height: 40px;
          background: var(--amber);
          border-radius: 999px;
          overflow: hidden;
          flex-shrink: 0;
          transition: background 0.25s ease, transform 0.15s ease;
        }

        .cta-wrapper:hover {
          background: var(--timber);
        }

        .cta-wrapper:active {
          transform: scale(0.97);
        }

        .cta-inner {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cta-text {
          position: absolute;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--charcoal);
          text-decoration: none;
          white-space: nowrap;
          transition: opacity 0.5s ease, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .cta-text.visible {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }

        .cta-text.hidden-up {
          opacity: 0;
          transform: translateY(-20px);
          pointer-events: none;
        }

        .cta-text.hidden-down {
          opacity: 0;
          transform: translateY(20px);
          pointer-events: none;
        }

        /* --- MOBILE --- */
        .mobile-toggle,
        .mobile-overlay,
        .mobile-logo {
          display: none;
        }

        /* Tablets (iPad 10 / Air / Pro 11" / Pro 13", Surface Pro, iPad mini...)
           show the FULL navbar, same as desktop. The hamburger menu is for
           phones only (700px wide and below). */
        @media (min-width: 701px) and (max-width: 900px) {
          /* slightly tighter pill on small tablets so it never feels cramped */
          .nav-item { padding: 8px 12px; }
          .nav-item::after { left: 12px; right: 12px; }
          .cta-wrapper { width: 170px; }
          .navbar-wrapper { right: 20px; }
        }

        @media (max-width: 700px) {
          .desktop-only {
            display: none;
          }

          .mobile-logo {
            display: flex;
            pointer-events: auto;
            position: fixed;
            top: 24px;
            left: 20px;
            z-index: 1002;
            padding: 0;
            border-right: none;
            margin: 0;
          }

          .mobile-toggle {
            display: flex;
            pointer-events: auto;
            position: fixed;
            top: 20px;
            right: 20px;
            width: 50px;
            height: 50px;
            align-items: center;
            justify-content: center;
            background: var(--graphite);
            border: 1px solid rgba(186, 131, 75, 0.25);
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 6px 18px rgba(16, 18, 19, 0.45);
            transition: background 0.25s ease, border-color 0.25s ease, transform 0.15s ease;
            z-index: 1002;
          }

          .mobile-toggle:hover {
            background: var(--slate);
            border-color: rgba(186, 131, 75, 0.45);
          }

          .mobile-toggle:active {
            transform: scale(0.94);
          }

          .mobile-toggle--open {
            background: var(--slate);
          }

          .hamburger-lines {
            width: 20px;
            height: 14px;
            position: relative;
          }

          .line {
            position: absolute;
            left: 0;
            width: 100%;
            height: 1.8px;
            border-radius: 999px;
            background: var(--mist-white);
            transform-origin: center;
            transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease;
          }

          .line-1 {
            top: 0;
          }

          .line-2 {
            top: 6px;
          }

          .line-3 {
            bottom: 0;
          }

          .line-1.open {
            top: 6px;
            transform: rotate(45deg);
          }

          .line-2.open {
            opacity: 0;
            transform: translateX(6px);
          }

          .line-3.open {
            bottom: 6px;
            transform: rotate(-45deg);
          }

          /* Circular reveal, expanding from the toggle button's own position */
          .mobile-overlay {
            display: flex;
            pointer-events: none;
            position: fixed;
            inset: 0;
            background: var(--charcoal);
            z-index: 1001;
            align-items: center;
            justify-content: center;
            clip-path: circle(0px at calc(100% - 45px) 45px);
            transition: clip-path 0.65s cubic-bezier(0.65, 0, 0.35, 1);
          }

          .mobile-overlay--open {
            pointer-events: auto;
            clip-path: circle(150vmax at calc(100% - 45px) 45px);
          }

          .mobile-menu-track {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 26px;
            text-align: center;
          }

          .mobile-cta-container {
            margin-top: 34px;
            opacity: 0;
            transform: translateY(16px);
            transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          }

          .mobile-overlay--open .mobile-cta-container {
            opacity: 1;
            transform: translateY(0);
            transition-delay: calc(0.15s + var(--delay));
          }

          .cta-wrapper--mobile {
            width: 220px;
            height: 48px;
          }

          .cta-wrapper--mobile .cta-text {
            font-size: 14px;
          }

          .mobile-nav-item {
            position: relative;
            display: inline-block;
            font-size: clamp(1.9rem, 7vw, 2.5rem);
            font-weight: 500;
            color: var(--fog);
            text-decoration: none;
            padding: 6px 20px;
            opacity: 0;
            transform: translateY(16px);
            transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), color 0.25s ease;
          }

          .mobile-overlay--open .mobile-nav-item {
            opacity: 1;
            transform: translateY(0);
            transition-delay: calc(0.15s + var(--delay));
          }

          .mobile-nav-item::after {
            content: "";
            position: absolute;
            left: 50%;
            bottom: 2px;
            width: 0;
            height: 1px;
            background: var(--amber);
            transform: translateX(-50%);
            transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          }

          .mobile-nav-item--active {
            color: var(--mist-white);
          }

          .mobile-nav-item--active::after {
            width: 36px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .mobile-overlay,
          .mobile-nav-item,
          .mobile-cta-container,
          .line,
          .nav-item::after,
          .cta-wrapper,
          .cta-text {
            transition: none !important;
          }
        }
      `}</style>
    </div>
  );
}