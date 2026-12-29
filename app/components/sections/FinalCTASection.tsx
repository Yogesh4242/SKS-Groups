//Final CTA
'use client';

import Link from 'next/link';

export default function FinalCTASection() {
  return (
    <section className="relative isolate w-full overflow-hidden bg-transparent">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Outfit:wght@300;400;500;600;700&display=swap');
      `}</style>

      <div aria-hidden="true" className="pointer-events-none relative z-20 -mt-56 h-56 w-full bg-gradient-to-b from-transparent via-[#080706]/60 to-[#080706]" />

      <div className="relative z-30 mx-auto flex min-h-[70vh] w-full max-w-[1700px] items-center px-6 py-28 sm:px-10 lg:px-16 xl:px-20 2xl:max-w-[1800px] min-[1920px]:max-w-[2000px]">
        <div className="w-full text-center">
          <div className="mx-auto mb-8 flex items-center justify-center gap-4">
            <span aria-hidden="true" className="h-px w-9 bg-[#866436]" />
            <span className="font-['Outfit',sans-serif] text-[10px] font-medium uppercase tracking-[0.3em] text-[#AB9C89]">
              Start Something
            </span>
            <span aria-hidden="true" className="h-px w-9 bg-[#866436]" />
          </div>

          <h2 className="mx-auto max-w-5xl font-['Cormorant_Garamond',serif] text-5xl font-semibold leading-[1.0] tracking-[-0.025em] text-[#f0ebe3] sm:text-6xl lg:text-[7rem]">
            Have something
            <br />
            <span className="font-light italic text-[#e2c06a]">worth building?</span>
          </h2>

          <p className="mx-auto mt-8 max-w-xl font-['Outfit',sans-serif] text-[clamp(12px,3.7vw,14px)] font-light leading-[1.85] text-[#8a8279] sm:text-base">
            Tell us what you're working on.
            <br className="sm:hidden" />{' '}
            Let's explore what we can build together.
          </p>

          <Link
            href="/contact"
            className="group mt-10 inline-flex h-14 items-center gap-5 rounded-full bg-[#866436] px-8 font-['Outfit',sans-serif] text-[10px] font-medium uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-[#967344] hover:shadow-[0_10px_40px_rgba(134,100,54,0.2)]"
          >
            <span>Start a Conversation</span>
            <span className="text-base transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>

      <div className="h-[20vh] w-full pointer-events-none" />
    </section>
  );
}