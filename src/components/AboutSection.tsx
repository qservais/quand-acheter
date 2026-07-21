"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function AboutSection() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about-copy",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ref.current, start: "top 60%" },
        }
      );
      gsap.to(".about-bg", {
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
    <section ref={ref} className="relative flex h-[90vh] items-center overflow-hidden bg-black">
      <div className="about-bg absolute inset-0 bg-gradient-to-br from-red-700 via-red-900 to-black opacity-90" />
      <div className="about-copy relative z-10 ml-[55%] max-w-md px-6 text-white md:px-0">
        <p className="mb-3 text-sm text-white/50">About us</p>
        <p className="text-2xl font-semibold leading-snug md:text-4xl">
          We started small, stacking tiny wins one by one. Today, we&apos;re a mighty team across
          strategy, creative, design, and development.
        </p>
        <a href="#" className="mt-4 inline-flex items-center gap-2 text-sm font-medium hover:opacity-70">
          <span aria-hidden>↳</span> Learn More
        </a>
      </div>
    </section>
  );
}
