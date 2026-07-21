"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

export default function ApproachCTA() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".approach-copy",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ref.current, start: "top 60%" },
        }
      );
      gsap.to(".approach-bg", {
        scale: 1.1,
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative flex h-[90vh] items-center overflow-hidden bg-neutral-800">
      <div className="approach-bg absolute inset-0 bg-gradient-to-br from-amber-800 via-neutral-700 to-neutral-900 opacity-80" />
      <div className="approach-copy relative z-10 ml-[55%] max-w-md px-6 text-white md:px-0">
        <p className="mb-3 text-sm text-white/50">Approach</p>
        <p className="text-2xl font-semibold leading-snug md:text-4xl">
          From machines powered by code to beauty powered by culture, the starting point never
          changes: define the feeling first.
        </p>
        <a href="#" className="mt-4 inline-flex items-center gap-2 text-sm font-medium hover:opacity-70">
          <span aria-hidden>↳</span> Learn More
        </a>
      </div>
    </section>
  );
}
