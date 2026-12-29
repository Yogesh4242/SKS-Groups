'use client';

import Image from 'next/image';
import Link from 'next/link';

export default function ProjectsSection() {
  return (
    <section id="projects" className="relative isolate w-full overflow-hidden bg-[#131313]">

      {/* SECTION TRANSITION */}
      <div aria-hidden="true" className="pointer-events-none relative z-20 -mt-56 h-56 w-full bg-gradient-to-b from-transparent via-[#131313]/60 to-[#131313]" />

      <div className="relative z-30 mx-auto w-full max-w-[1700px] px-6 py-28 sm:px-10 lg:px-16 xl:px-20 lg:py-36">

        <div className="grid items-end gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">

          {/* TEXT */}
          <div className="max-w-xl">

            <div className="mb-7 flex items-center gap-4">
              <span aria-hidden="true" className="h-px w-9 bg-[#866436]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#AB9C89]">
                Selected Work
              </span>
            </div>

            <h2 className="text-5xl font-medium leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-[5rem]">
              Ideas made
              <br />
              <span className="text-[#AB9C89]">real.</span>
            </h2>

            <p className="mt-8 max-w-md text-sm leading-7 text-white/50 sm:text-base sm:leading-8">
              Explore a selection of projects where planning,
              engineering, and execution come together.
            </p>

            <Link
              href="/projects"
              className="group mt-9 inline-flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white"
            >
              <span>View All Projects</span>
              <span className="text-[#AB9C89] transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>

          </div>

          {/* FEATURED PROJECT */}
          <Link
            href="/projects"
            className="group relative block aspect-[16/10] overflow-hidden rounded-[10px] bg-[#141414]"
          >
            <Image
              src="/landing/project-preview.png"
              alt="Featured SKS project"
              fill
              sizes="(max-width: 1024px) 100vw, 70vw"
              className="object-cover transition-transform duration-1000 group-hover:scale-[1.025]"
            />

            <div className="absolute inset-0 bg-black/20 transition-colors duration-500 group-hover:bg-black/5" />

            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between sm:bottom-8 sm:left-8 sm:right-8">

              <div>
                <p className="text-[9px] uppercase tracking-[0.25em] text-white/60">
                  Featured Project
                </p>

                <h3 className="mt-2 text-2xl font-medium text-white sm:text-3xl">
                  Explore Our Work
                </h3>
              </div>

              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#866436] group-hover:bg-[#866436]">
                ↗
              </span>

            </div>
          </Link>

        </div>

      </div>
    </section>
  );
}