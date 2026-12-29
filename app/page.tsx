// app/page.tsx
'use client';

import HeroScroll from './components/Herosection';
import ApacheSection from './components/sections/ApacheSection';
import FullImageApache from './components/sections/Apache-Full-Image';
import AboutSection from './components/sections/AboutSection';
import ServicesSection from './components/sections/ServicesSection';
import WhySKSSection from './components/sections/WhySKSSection';
import ApproachSection from './components/sections/ApproachSection';
import FinalCTASection from './components/sections/FinalCTASection';
import AboutandServices from  './components/sections/about+services';

const sksTexture = `url("data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="5" seed="11" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#noise)" opacity="1" />
  </svg>
`)}")`;

export default function Page() {
  return (
    <main className="relative w-full min-h-screen bg-[#080706] text-[#D0D5D5]">
      {/* ── Global Architectural Grid Texture ── */}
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

      {/* ── Global SVG Noise Texture ── */}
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

      {/* ── Content (above grid and texture) ── */}
      <div className="relative z-10">
        <HeroScroll />
        <ApacheSection />
        <FullImageApache />
        {/* <AboutSection />
        <ServicesSection /> */}
        <AboutandServices />
        <WhySKSSection />
        <ApproachSection />
        <FinalCTASection />
      </div>
    </main>
  );
}