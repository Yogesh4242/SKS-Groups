
'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from 'lenis/react';
import Snap from 'lenis/snap';

gsap.registerPlugin(ScrollTrigger);

const SNAP_AT: 'start' | 'end' | 'services-start' = 'start';
const SNAP_OFFSET = 0;
const SNAP_ZONE = '60%';
const SNAP_DURATION = 1.1;
const PAUSE_MS = 450;

// Desktop positioning — intentionally unchanged
const ABOUT_IMAGE_POSITION = { x: '88px', y: '48px' };
const ABOUT_BOTTOM_TEXT_POSITION = { x: '-45px', y: '5px' };

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lenis = useLenis();

  // Desktop-only Lenis snapping.
  // Mobile and tablet use natural scrolling.
  useEffect(() => {
    const section = sectionRef.current;
    if (!lenis || !section) return;

    const desktopQuery = window.matchMedia('(min-width: 1051px)');

    let snap: Snap | null = null;
    let removePoint: (() => void) | null = null;
    let pauseTimer: ReturnType<typeof setTimeout> | undefined;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    let observer: ResizeObserver | null = null;

    const place = () => {
      if (!snap) return;

      const host: HTMLElement =
        section.parentElement?.classList.contains('pin-spacer')
          ? section.parentElement
          : section;

      const rect = host.getBoundingClientRect();
      const topAbs = rect.top + window.scrollY;
      const bottomAbs = rect.bottom + window.scrollY;

      let value: number;

      if (SNAP_AT === 'start') {
        value = topAbs;
      } else {
        value = bottomAbs - window.innerHeight;

        if (SNAP_AT === 'services-start') {
          const services = document.querySelector<HTMLElement>(
            '.sks-services-section'
          );

          if (services) value += services.offsetHeight;
        }
      }

      removePoint?.();
      removePoint = snap.add(
        Math.max(0, Math.round(value + SNAP_OFFSET))
      );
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

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="sks-about-section relative isolate w-full overflow-hidden bg-transparent"
    >
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Outfit:wght@300;400;500;600;700&display=swap');

        /* ========================================
           DESKTOP — ORIGINAL DESIGN
           ======================================== */

        .sks-about-section {
          position: relative;
          width: 100%;
        }

        .about-mobile-image {
          display: flex;
        }

        .about-mobile-statement {
          display: flex;
        }

        /* ========================================
           MOBILE — UP TO 768px
           ======================================== */

        @media (max-width: 768px) {

          .sks-about-section {
            overflow: hidden;
            width: 100%;
          }

          /* Reduce the top transition space */
          .about-top-fade {
            height: 9rem !important;
            margin-top: -9rem !important;
          }

          /* Main content wrapper */
          .about-mobile-shell {
            width: 100%;
            padding-left: 24px;
            padding-right: 24px;
          }

          /* Single vertical composition */
          .about-mobile-grid {
            display: flex !important;
            flex-direction: column;
            gap: 0 !important;
            min-height: auto !important;
            width: 100%;
          }

          /* Text always appears first */
          .about-mobile-copy {
            order: 1;
            width: 100%;
            max-width: 100%;
            padding-top: 16px !important;
          }

          .about-mobile-eyebrow {
            margin-bottom: 20px !important;
            gap: 11px !important;
          }

          .about-mobile-eyebrow-line {
            width: 34px !important;
            height: 2px !important;
          }

          .about-mobile-eyebrow-text {
            font-size: 0.68rem !important;
            letter-spacing: 0.38em !important;
          }

          .about-mobile-heading {
            font-size: clamp(2.35rem, 8.5vw, 3rem) !important;
            line-height: 0.98 !important;
            letter-spacing: -0.035em !important;
          }

          .about-mobile-description {
            max-width: 100% !important;
            margin-top: 17px !important;
            font-size: 0.82rem !important;
            line-height: 1.8 !important;
          }

          /* Entire collage, never cropped */
          .about-mobile-image {
            order: 2;
            display: flex !important;
            position: relative;
            justify-content: center;
            align-items: center;

            width: 100%;
            height: auto;
            min-height: 0;

            margin-top: 26px;
            margin-bottom: 0;

            transform: none !important;
          }

          .about-mobile-image img {
            display: block !important;

            width: 100% !important;
            height: auto !important;

            max-width: 100% !important;
            max-height: none !important;

            object-fit: contain !important;
            object-position: center !important;

            user-select: none;
            pointer-events: none;
          }

          /* Desktop statement hidden on mobile */
          .about-mobile-statement {
            display: none !important;
          }

          /* Section ending */
          .about-mobile-divider {
            margin-top: 0;
            height: 1px;
            width: 100%;
            background: rgba(240, 235, 227, 0.28);
          }
        }

        /* ========================================
           SMALL PHONES
           ======================================== */

        @media (max-width: 380px) {

          .about-mobile-shell {
            padding-left: 20px;
            padding-right: 20px;
          }

          .about-mobile-heading {
            font-size: 2.25rem !important;
          }

          .about-mobile-description {
            font-size: 0.78rem !important;
          }

          .about-mobile-image {
            margin-top: 22px;
          }
        }

        /* ========================================
           REDUCED MOTION
           ======================================== */

        @media (prefers-reduced-motion: reduce) {
          .about-mobile-image img {
            transition: none !important;
          }
        }
      `}</style>

      {/* Top background transition */}
      <div
        aria-hidden="true"
        className="about-top-fade pointer-events-none relative z-20 -mt-72 h-72 w-full bg-gradient-to-b from-transparent via-[#131313]/60 to-[#131313]"
      />

      {/* Main About wrapper */}
      <div
        className="about-mobile-shell relative z-30 mx-auto w-full max-w-[1700px] px-[clamp(24px,5vw,80px)] 2xl:max-w-[1800px] min-[1920px]:max-w-[2000px]"
      >
        <div className="about-mobile-grid grid grid-cols-1 gap-y-10 lg:min-h-[100svh] lg:grid-cols-[0.9fr_1.1fr] lg:grid-rows-[auto_1fr] lg:gap-x-8">

          {/* ABOUT TEXT */}
          <div className="about-mobile-copy flex max-w-[680px] flex-col pt-24 lg:col-start-1 lg:row-start-1 lg:pt-32">

            <div className="about-mobile-eyebrow mb-[clamp(16px,2.5vw,36px)] flex flex-col gap-[clamp(12px,1.8vw,24px)]">

              <span
                aria-hidden="true"
                className="about-mobile-eyebrow-line h-[3px] w-[clamp(32px,3.5vw,56px)] bg-[#c9a03d]"
              />

              <span className="about-mobile-eyebrow-text font-['Outfit',sans-serif] text-[clamp(0.65rem,1.1vw,1.1rem)] font-light uppercase tracking-[0.42em] text-[#c9a03d]">
                About Us
              </span>

            </div>

            <h2
              id="about-heading"
              className="about-mobile-heading font-['Cormorant_Garamond',serif] text-[clamp(2.2rem,4vw,4.8rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-[#f0ebe3]"
            >
              ONE VISION
              <br />
              <span className="font-light italic text-[#e2c06a]">
                MANY EXPERTS
              </span>
            </h2>

            <p className="about-mobile-description mt-[clamp(16px,2vw,28px)] max-w-[26em] font-['Outfit',sans-serif] text-[clamp(0.85rem,1.1vw,1.15rem)] font-light leading-[1.85] text-[#8a8279]">
              SKS Groups brings together architects, engineers, construction
              experts, technology specialists and more — to turn ideas into
              complete, real-world solutions.
            </p>

          </div>

          {/* COMPLETE ABOUT COLLAGE */}
          <div
            aria-label="SKS Groups — architects, engineers and builders"
            className="about-mobile-image group relative flex w-full items-end justify-center self-stretch focus-visible:outline-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:justify-end"
            style={{
              transform: `translate(${ABOUT_IMAGE_POSITION.x}, ${ABOUT_IMAGE_POSITION.y})`,
            }}
          >

            <Image
              src="/landing/about-collage.png"
              alt="SKS Groups — architects, engineers and builders"
              width={1650}
              height={2000}
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1650px) 55vw, 55vw"
              draggable={false}
              className="block h-auto w-full max-w-[520px] origin-bottom-right select-none object-contain object-bottom transition-transform duration-1000 ease-out lg:h-full lg:w-auto lg:max-w-full lg:object-right-bottom"
            />

          </div>

          {/* DESKTOP FINAL STATEMENT */}
          <div
            className="about-mobile-statement flex flex-col items-start justify-between gap-6 pb-[clamp(28px,4vh,50px)] pt-10 md:flex-row md:items-end md:gap-10 lg:col-start-1 lg:row-start-2 lg:self-end"
            style={{
              transform: `translate(${ABOUT_BOTTOM_TEXT_POSITION.x}, ${ABOUT_BOTTOM_TEXT_POSITION.y})`,
            }}
          >

            <h2 className="w-full max-w-[650px] font-['Cormorant_Garamond',serif] text-[clamp(1.5rem,6.5vw,2.8rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-[#f0ebe3] md:text-[clamp(2.1rem,3.8vw,4.2rem)]">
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
          className="about-mobile-divider h-px w-full bg-[rgba(240,235,227,0.22)]"
        />

      </div>
    </section>
  );
}
