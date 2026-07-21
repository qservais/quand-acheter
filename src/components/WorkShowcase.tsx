"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

type CaseStudy = {
  name: string;
  tagline: string;
  gradient: string;
  span?: "large";
};

const CASE_STUDIES: CaseStudy[] = [
  { name: "Cottonball", tagline: "Cultivating a couture skincare experience", gradient: "from-emerald-200 to-lime-100", span: "large" },
  { name: "Amesa", tagline: "Pioneering engineered intelligence", gradient: "from-amber-800 to-stone-600" },
  { name: "Shield AI", tagline: "Building the future of defense", gradient: "from-neutral-900 to-neutral-700" },
  { name: "FreeGame", tagline: "Redefining representation for a new era of athletes", gradient: "from-black to-neutral-800", span: "large" },
  { name: "Mienne", tagline: "Awakening the senses", gradient: "from-rose-300 to-red-200" },
];

export default function WorkShowcase() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".work-card",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ref.current, start: "top 80%" },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="px-6 py-16 md:px-8">
      <div className="grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2">
        {CASE_STUDIES.map((cs, i) => (
          <article
            key={cs.name}
            className={`work-card flex flex-col gap-4 ${cs.span === "large" ? "md:mt-0" : "md:mt-24"}`}
          >
            <div className={`aspect-[4/3] w-full rounded-md bg-gradient-to-br ${cs.gradient}`} />
            <div className="flex items-baseline gap-3">
              <h3 className="font-semibold">{cs.name}</h3>
              <p className="text-black/50">{cs.tagline}</p>
            </div>
          </article>
        ))}
      </div>

      <a
        href="#"
        className="mt-12 inline-flex items-center gap-2 text-2xl font-medium hover:opacity-60"
      >
        <span aria-hidden>↳</span> All Work <sup className="text-sm">54</sup>
      </a>
    </section>
  );
}
