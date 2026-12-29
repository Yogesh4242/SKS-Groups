'use client';

import Link from 'next/link';

export default function HeroVideo() {
  return (
    <section className="relative h-screen min-h-[600px] w-full overflow-hidden bg-black">
      {/* Background Video */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src="/videos/construction-vid-for-hero-section-sks30fps.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="true"
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/45" />

      {/* Right-side Gradient */}
      <div className="absolute inset-0 bg-gradient-to-l from-black/70 via-black/30 to-transparent" />

      {/* Bottom Gradient */}

      {/* Hero Content */}
      <div className="relative z-10 flex h-full w-full items-center justify-end px-6 sm:px-10 md:px-16 lg:px-24">
        <div className="w-full max-w-2xl text-left">
          {/* Small Label */}
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.25em] text-white/70">
            SKS Construction
          </p>

          {/* Hero Heading */}
          <h1 className="text-5xl font-black font-medium leading-[0.95] tracking-tight text-white sm:text-6xl md:text-2xl lg:text-6xl ">
            WE BUILD WHAT

            <br />
            OTHERS ONLY PLAN.
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-lg text-base font-medium leading-relaxed text-white/60 sm:text-sm md:text-sm lg:text-sm">
            We take on challenging projects, solve complex problems, and deliver work built around precision, safety, and results
          </p>

          {/* CTA Buttons */}
          <div className="pointer-events-auto mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/projects"
              className="inline-flex h-14 items-center justify-center rounded-full bg-white px-7 text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.03] hover:bg-white/90"
            >
              View Our Projects
            </Link>

            <Link
              href="/contact"
              className="inline-flex h-14 items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:bg-white/20"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/60 md:flex position: left ">
        <span className="text-[10px] font-medium uppercase tracking-[0.3em]">
          Scroll
        </span>

        <div className="h-10 w-px overflow-hidden bg-white/20">
          <div className="h-1/2 w-full animate-pulse bg-white" />
        </div>  
      </div>
    
    <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />
    </section>
  );
}