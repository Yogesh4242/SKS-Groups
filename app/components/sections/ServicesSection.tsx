//app/components/sections/ServicesSection.tsx
'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  { 
    title: 'Architecture & Design', 
    description: 'Translating visionary concepts into meticulously crafted spaces that reflect your unique lifestyle.', 
    imageUrl: '/services/new-theme/Architecture.png' 
  },
  { 
    title: 'Turnkey Construction', 
    description: 'Delivering seamless, end-to-end execution where flawless craftsmanship meets unyielding structural integrity.', 
    imageUrl: '/services/new-theme/Turnkey Construction.png' 
  },
  { 
    title: 'Demolition', 
    description: 'Paving the way for new beginnings through safe, systematic, and precision-driven site clearance.', 
    imageUrl: '/services/new-theme/demolition.png' 
  },
  { 
    title: 'Renovation & Interiors', 
    description: 'Breathing new life into existing spaces with refined aesthetics, intelligent layouts, and bespoke detailing.', 
    imageUrl: '/services/new-theme/Renovation.png' 
  },
  { 
    title: 'Project Handover', 
    description: 'Ensuring flawless completion with rigorous quality checks, delivering your space perfectly ready for its new chapter.', 
    imageUrl: '/services/new-theme/project-Handover.png' 
  },
];

// The corrected SVG noise texture
const sksTexture = `url("data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="5" seed="11" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#noise)" opacity="1" />
  </svg>
`)}")`;

export default function ServicesPageSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);
  useGSAP(() => {
    const section = sectionRef.current;
    const aboutSection = document.getElementById('about');
    if (!section) return;

    const cards = cardsRef.current.filter((c): c is HTMLDivElement => c !== null);
    if (cards.length < 2) return;

    gsap.set(cards, { yPercent: 0 });
    gsap.set(cards.slice(1), { yPercent: 100 });

    const startStr = () => `top ${window.innerHeight - section.offsetHeight}px`;
    const endStr = () => `+=${(cards.length - 1) * window.innerHeight}`;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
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

    if (aboutSection) {
      ScrollTrigger.create({
        trigger: section,
        start: startStr,
        end: endStr,
        pin: aboutSection,
        pinSpacing: false, 
        invalidateOnRefresh: true,
      });
    }
  }, { scope: sectionRef, dependencies: [] });

  return (
    <section ref={sectionRef} className="sks-services-section relative z-20 w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Outfit:wght@300;400;500;600;700&display=swap');

        .sks-services-section {
          /* Your Editorial Design System Variables */
          --text-primary: #f0ebe3;
          --text-secondary: #8a8279;
          --text-muted: #4a4740;
          --gold: #c9a03d;
          --gold-light: #e2c06a;
          
          position: relative;
          width: 100%;
          height: 70vh; 
          
          background: #6B6B6B;
          color: var(--text-primary);
        }

        .sks-card-viewport {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 120%;
          overflow: hidden;
          isolation: isolate;
          z-index: 10;
        }

        .sks-card {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: stretch;
          background: #3D3D3D; 
          border-top: 1px solid #ffffff; 
          will-change: transform;
          transform: translateZ(0);
          backface-visibility: hidden;
        }

        .sks-card::before {
          content: "";
          position: absolute;
          inset: 0;
          background-color: transparent;
          background-image: var(--sks-grain);
          background-repeat: repeat;
          background-size: 140px 140px;
          background-blend-mode: soft-light;
          pointer-events: none;
          z-index: 0;
        }

        .sks-card:nth-child(1) { z-index: 1; }
        .sks-card:nth-child(2) { z-index: 2; }
        .sks-card:nth-child(3) { z-index: 3; }
        .sks-card:nth-child(4) { z-index: 4; }
        .sks-card:nth-child(5) { z-index: 5; }

        .sks-card-inner { width: 100%; height: 100%; position: relative; z-index: 1; }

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
          background: #1a1a1a;
          overflow: hidden;
        }

        .sks-image-col img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top; 
          transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
        }
        
        .sks-card:hover .sks-image-col img { transform: scale(1.0); }

        .sks-text-col {
          display: flex;
          flex-direction: column;
          justify-content: center; 
          max-width: 570px;
          padding-right: clamp(0px, 2vw, 35px);
          position: relative;
        }

        /* TEXT WRAPPER: Replaces the glass but keeps your perfect positioning */
        .sks-text-wrapper {
          position: relative;
          margin-bottom: 250px; 
          display: flex;
          flex-direction: column;
          gap: 16px;
          z-index: 2;
        }

        /* EYEBROW STYLING: Applies your luxury 'Eyebrow Text' parameters */
        .sks-service-label {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 0;
          font-family: 'Outfit', sans-serif;
          font-size: 0.75rem; 
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.25em; /* Extremely wide tracking */
          color: #511310;
          
        }

        .sks-service-label::before {
          content: "";
          display: block;
          width: 40px;
          height: 1px;
          background: #511310 ;
        }

        /* HERO STYLING: Applies your luxury 'Hero Title' parameters to the description */
        .sks-content-desc {
          margin: 0;
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2.4rem, 4vw, 3.2rem); 
          font-weight: 600; /* Semi-bold as requested */
          line-height: 1.1; /* Tight line height */
          letter-spacing: -0.025em; /* Tightly kerned editorial look */
          color: #511310;
          max-width: 1200px;
        }

        /* GHOST NUMBERS: Inspired by your design system brief */
        .project-ghost-num {
          position: absolute;
          top: -120px;
          right: -20px;
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(120px, 18vw, 220px);
          font-weight: 700;
          color: transparent;
          -webkit-text-stroke: 1px rgba(201, 160, 61, 0.15); /* Gold outline */
          line-height: 1;
          z-index: 0;
          pointer-events: none;
          user-select: none;
        }

        @media (max-width: 1050px) {
          .sks-grid { grid-template-columns: minmax(0, 1.25fr) minmax(240px, 1fr); gap: 30px; }
          .sks-content-desc { font-size: clamp(2rem, 4vw, 2.8rem); max-width: 100%; }
        }

        @media (max-width: 768px) {
          .sks-services-section { height: 65svh; }
          .sks-grid { display: flex; flex-direction: column; align-items: stretch; gap: 0; height: 100%; }
          .sks-image-col { width: 100%; max-width: none; height: 45%; }
          .sks-text-col { 
            max-width: none; 
            padding: 0 clamp(24px, 5vw, 80px); 
            height: 55%; 
            justify-content: center;
          }
          .sks-text-wrapper {
            margin-bottom: 0; /* Reset spacing for mobile center-alignment */
          }
          .sks-service-label { font-size: 0.7rem; }
          .sks-content-desc { font-size: clamp(1.8rem, 7vw, 2.4rem); }
          .project-ghost-num { top: -60px; right: 0px; font-size: 100px; }
        }
      `}</style>

      <div 
        className="sks-card-viewport" 
        style={{ '--sks-grain': sksTexture } as React.CSSProperties}
      >
        {SERVICES.map((service, index) => (
          <article
            key={service.title}
            ref={(el) => { cardsRef.current[index] = el; }}
            className="sks-card"
          >
            <div className="sks-container sks-card-inner">
              <div className="sks-grid">
                <div className="sks-image-col">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </div>

                <div className="sks-text-col">
                  {/* Invisible wrapper to hold exact vertical spacing without glass */}
                  <div className="sks-text-wrapper">
                    {/* Ghost Number from your design system */}
                    <div className="project-ghost-num">
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    <h3 className="sks-service-label">
                      {service.title}
                    </h3>
                    <p className="sks-content-desc">
                      {service.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}