"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

export default function GlobalStatement() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".global-statement-text",
        { opacity: 0.15 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 90%",
            end: "top 40%",
            scrub: true,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="border-y border-black/80 px-6 py-14 md:px-8 md:py-20">
      <h2 className="global-statement-text max-w-6xl text-3xl font-bold uppercase leading-[1.05] tracking-tight md:text-6xl">
        TinyWins is a global feelings studio that builds obsession-worthy brands for the modern
        age.
      </h2>
    </section>
  );
}
