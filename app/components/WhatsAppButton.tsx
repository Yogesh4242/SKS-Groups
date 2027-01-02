// app/components/WhatsAppButton.tsx



'use client';

import { usePathname } from "next/navigation";

const PHONE_NUMBER = '919962819789'; // country code + number, no "+" or spaces
const MESSAGE = "Hello SKS Groups, I'd like to inquire about your construction services.";
const HREF = `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(MESSAGE)}`;

//conditional button hidden on some chossen routes, same as ConditionalNavbar.tsx
const hiddenRoutes = [
  "/projects/dreamwalk/project1",
  "/projects/dreamwalk/project2",
  "/projects/dreamwalk/project3",
  "/projects/dreamwalk/project4",
  "/projects/dreamwalk/calibrate",
  "/2d-calibrate",
];

export default function WhatsAppButton() {
  const pathname = usePathname();
  
    const hidewhatsappbutton = hiddenRoutes.some(
      (route) =>
        pathname === route ||
        pathname.startsWith(`${route}/`)
    );
  
    if (hidewhatsappbutton) return null;

  return (
    <>
      <style>{`
        .wa-btn {
          position: fixed;
          right: calc(20px + env(safe-area-inset-right, 0px));
          bottom: calc(20px + env(safe-area-inset-bottom, 0px));
          z-index: 900; /* above the page, below the navbar (1000) and the mobile menu (1001+) */
          animation: wa-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) 1.6s both;
        }
        @media (min-width: 640px) {
          .wa-btn { right: calc(24px + env(safe-area-inset-right, 0px)); bottom: calc(24px + env(safe-area-inset-bottom, 0px)); }
        }
        @media (min-width: 1024px) {
          .wa-btn { right: calc(32px + env(safe-area-inset-right, 0px)); bottom: calc(32px + env(safe-area-inset-bottom, 0px)); }
        }

        @keyframes wa-in {
          from { opacity: 0; transform: translateY(16px) scale(0.85); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        /* soft gold ring that breathes outward every few seconds */
        @keyframes wa-ring {
          0%   { transform: scale(1);   opacity: 0.55; }
          70%  { transform: scale(1.55); opacity: 0; }
          100% { transform: scale(1.55); opacity: 0; }
        }
        .wa-ring { animation: wa-ring 3.6s ease-out 2.4s infinite; }
        .wa-btn:hover .wa-ring { animation: none; opacity: 0; }

        @media (prefers-reduced-motion: reduce) {
          .wa-btn { animation: none; }
          .wa-ring { animation: none; opacity: 0; }
        }
      `}</style>

      <a
        href={HREF}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with SKS Groups on WhatsApp"
        className="wa-btn group flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#c9a03d]/60 bg-[#0b0b0c] text-[#c9a03d] shadow-[0_10px_30px_rgba(0,0,0,0.55)] transition-all duration-300 hover:border-[#c9a03d] hover:bg-[#c9a03d] hover:text-[#0b0b0c] hover:shadow-[0_10px_40px_rgba(201,160,61,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a03d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080706] active:scale-95"
      >
        {/* breathing gold ring */}
        <span
          aria-hidden="true"
          className="wa-ring pointer-events-none absolute inset-0 rounded-full border border-[#c9a03d]"
        />

        {/* WhatsApp icon */}
        <svg className="relative h-[26px] w-[26px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>

        {/* Tooltip: desktop only */}
        <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full border border-[#c9a03d]/0 bg-[#0b0b0c] px-4 py-2 font-['Outfit',sans-serif] text-[10px] font-medium uppercase tracking-[0.2em] text-[#e2c06a] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
          Chat on WhatsApp
        </span>
      </a>
    </>
  );
}