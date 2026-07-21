"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function Statement() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".statement-italic",
        { opacity: 0.15 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".statement-italic",
            start: "top 85%",
            end: "top 45%",
            scrub: true,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>(".statement-word").forEach((word, i) => {
        gsap.fromTo(
          word,
          { opacity: 0.12 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: word,
              start: "top 90%",
              end: "top 55%",
              scrub: true,
            },
          }
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const heading = "LET'S MAKE THEM FEEL SOMETHING";

  return (
    <section ref={rootRef} className="flex flex-col gap-6 px-6 py-32 md:gap-8 md:px-8 md:py-48">
      <p className="mx-auto max-w-2xl text-center text-sm font-medium text-black/50">
        The only thing that matters is how you make them feel
      </p>
      <p className="statement-italic mx-auto mb-16 max-w-3xl text-center font-serif text-3xl italic leading-snug md:mb-24 md:text-5xl">
        We build brands that triumph with emotion.
      </p>

      <h2 className="mx-auto max-w-6xl text-center text-[10vw] font-semibold uppercase leading-[0.92] tracking-[-0.03em] md:text-[6.4vw]">
        {heading.split(" ").map((word, i) => (
          <span key={i} className="statement-word mr-[0.25em] inline-block">
            {word}
          </span>
        ))}
      </h2>
    </section>
  );
}
