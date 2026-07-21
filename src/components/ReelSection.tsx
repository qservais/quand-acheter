"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import GrainCanvas from "./GrainCanvas";

export default function ReelSection() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".reel-btn",
        { scale: 0.7, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.8,
          ease: "back.out(1.6)",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 70%",
          },
        }
      );
      gsap.to(".reel-bg", {
        scale: 1.15,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="relative flex h-[90vh] items-center justify-center overflow-hidden bg-black">
      <div className="reel-bg absolute inset-0 bg-gradient-to-br from-neutral-900 via-black to-neutral-800" />
      <GrainCanvas opacity={0.05} />
      <button className="reel-btn group relative z-10 flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20">
        <span className="flex h-6 w-6 items-center justify-center">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3 translate-x-px">
            <path d="M6 4l14 8-14 8V4z" />
          </svg>
        </span>
        Play Reel
      </button>
    </section>
  );
}
