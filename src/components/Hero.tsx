"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const STATS = [
  "357% average client value growth",
  "7 unicorns and counting",
  "$10B+ raised by TinyWins portfolio companies",
];

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.4, defaults: { ease: "power4.out" } });
      tl.fromTo(
        ".hero-line",
        { yPercent: 110 },
        { yPercent: 0, duration: 1.1, stagger: 0.08 }
      ).fromTo(
        ".hero-stat",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 },
        "-=0.4"
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="relative flex min-h-screen flex-col justify-between px-6 pb-10 pt-32 md:px-8 md:pt-40">
      <div className="flex flex-1 flex-col justify-center gap-1 md:gap-2">
        <div className="overflow-hidden">
          <h1 className="hero-line text-[13vw] font-semibold uppercase leading-[0.87] tracking-[-0.04em] md:text-[8.6vw]">
            The only thing
          </h1>
        </div>
        <div className="overflow-hidden">
          <h1 className="hero-line text-[13vw] font-semibold uppercase leading-[0.87] tracking-[-0.04em] md:text-[8.6vw]">
            that matters
          </h1>
        </div>
        <div className="overflow-hidden self-end text-right">
          <h1 className="hero-line text-[13vw] font-semibold uppercase leading-[0.87] tracking-[-0.04em] md:text-[8.6vw]">
            is how you
          </h1>
        </div>
        <div className="overflow-hidden self-end text-right">
          <h1 className="hero-line text-[13vw] font-semibold uppercase leading-[0.87] tracking-[-0.04em] md:text-[8.6vw]">
            make them feel
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 text-sm font-medium text-black/70 md:grid-cols-3 md:gap-8">
        {STATS.map((stat) => (
          <p key={stat} className="hero-stat">
            {stat}
          </p>
        ))}
      </div>
    </section>
  );
}
