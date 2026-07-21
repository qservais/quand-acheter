"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type FeelStep = {
  feeling: string;
  client: string;
  gradient: string;
};

const STEPS: FeelStep[] = [
  { feeling: "Elevated", client: "Joby", gradient: "from-sky-300 via-sky-100 to-amber-100" },
  { feeling: "Bright", client: "Halo Industries", gradient: "from-zinc-800 via-zinc-600 to-zinc-400" },
  { feeling: "Radiant", client: "Cottonball", gradient: "from-emerald-300 via-lime-200 to-white" },
  { feeling: "Optimized", client: "Amesa", gradient: "from-amber-300 via-yellow-200 to-orange-100" },
  { feeling: "Steady", client: "Axum Capital", gradient: "from-slate-700 via-slate-500 to-slate-300" },
  { feeling: "Fortified", client: "Shield AI", gradient: "from-neutral-900 via-neutral-700 to-neutral-500" },
  { feeling: "Turned On", client: "Mienne", gradient: "from-rose-300 via-pink-200 to-white" },
  { feeling: "Polished", client: "Azione", gradient: "from-stone-300 via-stone-200 to-stone-100" },
  { feeling: "Ahead Of The Game", client: "Freegame", gradient: "from-indigo-400 via-violet-300 to-fuchsia-200" },
  { feeling: "At Home", client: "Keyes", gradient: "from-orange-200 via-amber-100 to-white" },
  { feeling: "Well Mastered", client: "Hallandale", gradient: "from-teal-300 via-cyan-200 to-white" },
  { feeling: "Unleashed", client: "Tony Robbins", gradient: "from-red-500 via-orange-400 to-yellow-300" },
  { feeling: "Gutsy", client: "Supergut", gradient: "from-lime-300 via-green-200 to-white" },
  { feeling: "Healthy", client: "Albertsons", gradient: "from-red-400 via-rose-300 to-orange-200" },
  { feeling: "United", client: "Veritas Veterinary Partners", gradient: "from-blue-400 via-sky-300 to-cyan-200" },
  { feeling: "Purposeful", client: "Noble Machines", gradient: "from-neutral-800 via-neutral-600 to-neutral-400" },
];

export default function FeelGallery() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current!;
      const totalScroll = track.scrollWidth - window.innerWidth;

      const st = ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: "top top",
        end: () => `+=${totalScroll}`,
        pin: true,
        scrub: 1,
        onUpdate: (self) => {
          const idx = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length));
          setActive(idx);
        },
      });

      gsap.to(track, {
        x: () => -totalScroll,
        ease: "none",
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: () => `+=${totalScroll}`,
          scrub: 1,
        },
      });

      return () => st.kill();
    }, wrapperRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={wrapperRef} className="relative h-screen overflow-hidden bg-white">
      <h2 className="pointer-events-none absolute inset-x-0 top-16 z-10 text-center text-3xl font-medium md:text-5xl">
        Make them feel <span className="font-bold">{STEPS[active].feeling}</span>
      </h2>

      <div ref={trackRef} className="flex h-full w-max items-center gap-10 pl-[8vw]">
        {STEPS.map((step, i) => (
          <div key={step.client} className="flex items-center gap-10">
            <div
              className={`h-[70vh] w-[26vw] min-w-[280px] rounded-md bg-gradient-to-br ${step.gradient} shadow-sm transition-opacity duration-300`}
              style={{ opacity: i === active ? 1 : 0.45 }}
            />
            <div
              className={`h-[46vh] w-[18vw] min-w-[190px] rounded-md bg-gradient-to-br ${step.gradient} opacity-70`}
            />
          </div>
        ))}
      </div>

      <div className="absolute bottom-10 left-1/2 z-10 -translate-x-1/2">
        <span className="text-xs font-medium tracking-wide text-black/60">
          {STEPS[active].client.toUpperCase()} {STEPS[active].feeling.toUpperCase()}
        </span>
      </div>

      <div className="absolute bottom-24 left-1/2 z-10 flex -translate-x-1/2 gap-1">
        {STEPS.map((step, i) => (
          <span
            key={step.client}
            className="h-3 w-px bg-black/20 transition-all duration-300"
            style={{
              backgroundColor: i === active ? "black" : undefined,
              height: i === active ? "16px" : undefined,
            }}
          />
        ))}
      </div>
    </section>
  );
}
