'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

// One entry per visual line. Each word is its own element so it can slide up,
// and each line has its own mask. No SplitType: it measured the lines once at
// load and never re-measured them, so resizing left stale line breaks behind.
const HEADING_LINES = ['Step inside before', 'it is built.'];

export default function FullImageApache() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 50%',
        toggleActions: 'play none none none',
      },
    });

    tl.from('.exp-word', {
      yPercent: 120,
      opacity: 0,
      duration: 0.8,
      stagger: 0.05,
      ease: 'power2.out',
    }).from(
      '.exp-btn-wrapper',
      {
        y: 30,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
      },
      '-=0.4'
    );
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      // Same design at every size: full-bleed image with the text sitting on top, right-aligned.
      // Height by screen:
      //   phones (<640)      4:5 box     tablets (640-1023)  4:3 box
      //   desktop (landscape) full screen height
      //   large tablets held upright (e.g. iPad Pro 13", 1032px wide) 4:3 box, not a tall strip
      className="experience-section relative z-40 flex aspect-[4/5] min-h-[420px] w-full flex-col items-end justify-start overflow-hidden bg-[#131313] px-6 pt-24 sm:aspect-[4/3] sm:min-h-0 sm:px-10 sm:pt-28 md:px-16 md:pt-32 lg:aspect-auto lg:h-[100svh] lg:min-h-[600px] lg:px-24 lg:pt-56 lg:portrait:aspect-[4/3] lg:portrait:h-auto lg:portrait:min-h-0 lg:portrait:pt-40"
    >
      {/* IMPORT PROJECTS PAGE FONTS */}

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Outfit:wght@300;400;500;600;700&display=swap');
      `}</style>

      {/* Text + button. Right-aligned to the same edge at every screen size. */}
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-end text-right">
        <h2 className="exp-heading font-['Cormorant_Garamond',serif] text-[clamp(1.9rem,9vw,4.25rem)] font-semibold leading-[1.0] tracking-[-0.025em] text-[#f0ebe3] lg:pt-45 lg:pr-10 lg:text-[clamp(2.25rem,5vw,4.75rem)]">
          {HEADING_LINES.map((line) => (
            // overflow-hidden is the reveal mask; the padding/negative margin stop it clipping descenders (p, y, g)
            // whitespace-nowrap keeps each line on ONE line on every phone / tablet width
            <span key={line} className="block overflow-hidden whitespace-nowrap pb-[0.15em] -mb-[0.15em]">
              {line.split(' ').map((word, i) => (
                <span key={i}>
                  {i > 0 ? ' ' : null}
                  {/* Italic styling applied strictly to the second line targeting the exact gold and font weight */}
                  <span className={`exp-word inline-block ${line === 'it is built.' ? 'italic font-light text-[#e2c06a]' : ''}`}>
                    {word}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h2>

        <div className="exp-btn-wrapper mt-6 max-w-full sm:mt-8 md:mt-10 lg:pr-10">
          <Link
            href="https://dreamwalk.sksgroups.net/projects/Apache-Residence"
            className="group inline-flex h-12 max-w-full items-center justify-center gap-3 rounded-full border border-white/20 bg-white/[0.04] px-5 font-['Outfit',sans-serif] text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-[#c9a03d] backdrop-blur-md transition-all duration-400 hover:border-[#c9a03d] hover:bg-[#c9a03d] hover:tracking-[0.2em] hover:text-[#000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a03d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#131313] max-[359px]:gap-2 max-[359px]:px-4 max-[359px]:text-[10px] max-[359px]:tracking-[0.1em] sm:h-14 sm:gap-4 sm:px-8 "
          >
            <span>Experience our project in 3D</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-[#c9a03d] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#000]"
            >
              <path
                d="M2 7H11.5M7.5 3L11.5 7L7.5 11"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>

      {/* Full-bleed background image, behind the text at every screen size */}
      {/* Responsive background images */}
<div className="absolute inset-0 z-0">

  {/* Desktop + Tablet */}
  <Image
    src="/full-screen-image/full-screen-apache.webp"
    alt="3D Project Experience"
    fill
    sizes="100vw"
    quality={100}
    className="hidden object-cover object-center sm:block"
    priority
  />

  {/* Mobile */}
  <Image
    src="/full-screen-image/mobile-full-screen.webp"
    alt="3D Project Experience"
    fill
    sizes="100vw"
    quality={100}
    className="block object-cover object-center sm:hidden"
    priority
  />

  {/* Overlay */}
  <div
    aria-hidden="true"
    className="absolute inset-0 bg-black/20 bg-gradient-to-bl from-black/80 via-black/30 to-transparent lg:from-black/75 lg:via-black/25"
  />

</div>
    </section>
  );
}