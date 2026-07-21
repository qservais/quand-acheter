"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import GrainCanvas from "./GrainCanvas";

const FOOTER_LINKS = ["Work", "About", "Approach", "News", "Careers"];
const SOCIALS = ["Instagram", "LinkedIn", "X"];

export default function Footer() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".footer-word",
        { yPercent: 100 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top bottom",
            end: "top 40%",
            scrub: true,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={ref} className="relative z-0 w-full overflow-hidden bg-white pt-20">
      <GrainCanvas opacity={0.04} />
      <div className="relative z-10 flex flex-col gap-16 px-6 md:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div>
            <p className="text-3xl text-black/30 md:text-5xl">Let&apos;s win together</p>
            <a href="mailto:hello@tinywins.com" className="text-3xl font-bold md:text-5xl">
              hello@tinywins.com
            </a>
          </div>
          <div className="flex gap-16">
            <div>
              <p className="mb-3 text-sm text-black/40">TinyWins</p>
              <ul className="flex flex-col gap-2 text-sm font-medium">
                {FOOTER_LINKS.map((link) => (
                  <li key={link}>
                    <a href="#" className="hover:opacity-60">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-3 text-sm text-black/40">Connect On</p>
              <ul className="flex flex-col gap-2 text-sm font-medium">
                {SOCIALS.map((s) => (
                  <li key={s}>
                    <a href="#" className="hover:opacity-60">
                      {s}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="overflow-hidden leading-none">
          <div className="footer-word select-none whitespace-nowrap text-[19vw] font-black uppercase tracking-tight">
            TinyWins
          </div>
        </div>
      </div>
    </footer>
  );
}
