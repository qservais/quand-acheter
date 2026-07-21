"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const ITEMS = [
  { tag: "Partnerships", date: "Jan 29, 2026", title: "Launching a digital identity for Joby's all electric air taxi" },
  { tag: "Partnerships", date: "Jan 29, 2026", title: "Positioning Visa for new eyes on social" },
  { tag: "Launches", date: "Oct 24, 2024", title: "Halle Berry rebrands menopause with Respin" },
  { tag: "Client Wins", date: "May 28, 2025", title: "Joby announces closing of $250M investment from Toyota" },
  { tag: "Partnerships", date: "Jan 29, 2026", title: "Imagining the future of work with Salesforce" },
];

export default function PartnershipsGrid() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".partnership-card",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: ref.current, start: "top 75%" },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="border-t border-black/10 px-6 py-24 md:px-8">
      <div className="mb-14 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 className="max-w-2xl text-3xl font-semibold uppercase leading-tight tracking-tight md:text-5xl">
          Dollars raised. Accolades earned. Horizons conquered.
        </h2>
        <a href="#" className="whitespace-nowrap text-sm font-medium underline underline-offset-4">
          See more
        </a>
      </div>
      <p className="mb-10 text-sm text-black/60">Latest partnerships, launches, recognition, and press</p>

      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-md bg-black/10 md:grid-cols-5">
        {ITEMS.map((item) => (
          <article key={item.title} className="partnership-card flex flex-col gap-6 bg-white p-6">
            <div className="flex items-center justify-between text-xs font-medium text-black/50">
              <span>{item.tag}</span>
              <span>{item.date}</span>
            </div>
            <h3 className="text-base font-medium leading-snug">{item.title}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
