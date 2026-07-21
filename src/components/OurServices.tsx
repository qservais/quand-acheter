"use client";

import { useState } from "react";

type Service = {
  name: string;
  bullets: string[];
  gradient: string;
};

const SERVICES: Service[] = [
  {
    name: "Strategy",
    bullets: ["Platform", "Positioning", "Brand Architecture", "Naming"],
    gradient: "from-sky-300 to-blue-100",
  },
  {
    name: "Verbal Identity",
    bullets: ["Messaging Framework", "Tone Of Voice", "Storytelling", "Copywriting"],
    gradient: "from-rose-300 to-red-100",
  },
  {
    name: "Visual Identity",
    bullets: ["Logo & Identity System", "Color & Typography", "Design Guidelines"],
    gradient: "from-emerald-300 to-lime-100",
  },
  {
    name: "Digital Experience",
    bullets: ["Website Design & Development", "Apps & Platforms", "Product Design & Development"],
    gradient: "from-amber-200 to-orange-100",
  },
  {
    name: "Go to Market Strategy",
    bullets: ["Launch Strategy", "Channel Planning", "Campaign Development"],
    gradient: "from-violet-300 to-indigo-100",
  },
  {
    name: "Future Evolution",
    bullets: ["Web3 Adoption & Tokenization", "AI Integration", "Exploratory Concepting"],
    gradient: "from-stone-300 to-neutral-100",
  },
];

const LOGO_ROWS = [
  ["Albertsons", "Ferrari", "Equinox", "Victoria's Secret", "ReSpin", "Shield AI"],
  ["turnkey", "Shield AI", "Supergut", "Roche", "immi", "CBRE"],
];

export default function OurServices() {
  const [active, setActive] = useState(0);
  const service = SERVICES[active];

  return (
    <section className="border-b border-black/10 px-6 py-16 md:px-8">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[160px_1fr_320px]">
        <p className="text-sm font-medium text-black/50">Our services</p>

        <ol className="flex flex-col">
          {SERVICES.map((s, i) => (
            <li key={s.name}>
              <button
                onClick={() => setActive(i)}
                className={`flex w-full items-baseline gap-4 py-2 text-left text-3xl font-semibold transition-colors md:text-5xl ${
                  i === active ? "text-black" : "text-black/20 hover:text-black/40"
                }`}
              >
                <span className="text-xl md:text-2xl">{i + 1}</span>
                {s.name}
              </button>
              {i === active && (
                <ul className="flex flex-col gap-1 py-4 text-sm text-black/70 md:hidden">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>

        <div className="hidden flex-col gap-4 md:flex">
          <div className={`aspect-square w-full rounded-md bg-gradient-to-br ${service.gradient}`} />
          <ul className="flex flex-col gap-1 text-sm text-black/70">
            {service.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-black/10 pt-8 text-lg font-medium text-black/60">
        {LOGO_ROWS[active % LOGO_ROWS.length].map((logo) => (
          <span key={logo}>{logo}</span>
        ))}
      </div>
    </section>
  );
}
