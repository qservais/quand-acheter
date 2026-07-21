"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

type LogoItem = { name: string; gradient: string };

const VITAL: LogoItem[] = [
  { name: "Cottonball", gradient: "from-emerald-200 to-lime-100" },
  { name: "Mienne", gradient: "from-rose-300 to-red-200" },
  { name: "ReSpin", gradient: "from-amber-200 to-yellow-100" },
  { name: "Hallandale", gradient: "from-sky-200 to-cyan-100" },
  { name: "Hydrinity", gradient: "from-blue-200 to-indigo-100" },
  { name: "Senté", gradient: "from-fuchsia-200 to-pink-100" },
];

const FUTURE_PROOF: LogoItem[] = [
  { name: "Shield AI", gradient: "from-neutral-700 to-neutral-500" },
  { name: "Noble Machines", gradient: "from-neutral-600 to-neutral-400" },
  { name: "Field AI", gradient: "from-neutral-800 to-neutral-600" },
  { name: "Halo Industries", gradient: "from-neutral-700 to-neutral-500" },
  { name: "Amesa", gradient: "from-neutral-600 to-neutral-400" },
];

function LogoGrid({
  heading,
  blurb,
  items,
  dark = false,
}: {
  heading: string;
  blurb: string;
  items: LogoItem[];
  dark?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".logo-tile",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          scrollTrigger: { trigger: ref.current, start: "top 80%" },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ref}
      className={`px-6 py-16 md:px-8 ${dark ? "bg-black text-white" : "bg-white text-black"}`}
    >
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 className="text-4xl font-black uppercase tracking-tight md:text-6xl">{heading}</h2>
        <p className={`max-w-md text-lg leading-snug ${dark ? "text-white/70" : "text-black/70"}`}>
          {blurb}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-5">
        {items.map((item) => (
          <div key={item.name} className="logo-tile flex flex-col gap-3">
            <div className={`aspect-square w-full rounded-md bg-gradient-to-br ${item.gradient}`} />
            <p className="text-sm font-medium">{item.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LogosSection() {
  return (
    <section>
      <LogoGrid
        heading="Feeling Vital"
        blurb="Beauty. Wellness. Healthy living. We turn differentiation into desire and brands into category leaders."
        items={VITAL}
      />
      <LogoGrid
        heading="Feeling Future-Proof"
        blurb="Industrial. Intelligence. Defense. We turn market-edge technology into clarity, credibility, and narrative power."
        items={FUTURE_PROOF}
        dark
      />
    </section>
  );
}
