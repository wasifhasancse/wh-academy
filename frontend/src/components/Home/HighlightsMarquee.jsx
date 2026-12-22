"use client";

import Marquee from "react-fast-marquee";

const ITEMS = [
  "Structured video courses",
  "One-click enrollment",
  "Instructor & Admin dashboards",
  "Learn at your own pace",
  "Server-side search & filters",
];

export default function HighlightsMarquee() {
  return (
    <section
      aria-label="Platform highlights"
      className="border-y border-emerald-900/10 bg-[#F0FFDF]/65 text-slate-800"
    >
      <div className="container-custom flex items-center gap-5 py-3.5">
        <span className="hidden shrink-0 rounded-full bg-white px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-900 sm:inline-flex">
          Why WH Academy
        </span>
        <div className="min-w-0 flex-1">
          <Marquee autoFill pauseOnHover speed={36}>
            {ITEMS.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-3 pr-9 text-sm font-bold"
              >
                <span className="h-2 w-2 rounded-full bg-[#FFAAB8]" />
                {item}
              </span>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
