"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const NAV_LINKS = ["Work", "Approach", "About", "Careers", "News", "Contact"];

export default function Header() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.fromTo(
      ref.current,
      { y: -40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.2 }
    );
  }, []);

  return (
    <header
      ref={ref}
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-4 md:px-8"
    >
      <nav className="flex items-center gap-8 rounded-md bg-[#efefef] px-4 py-2.5">
        <a href="/" className="flex items-center gap-2 pr-2 text-sm font-bold tracking-tight">
          <span className="text-lg leading-none">TW</span>
        </a>
        <ul className="hidden items-center gap-6 text-sm font-medium md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link}>
              <a href="#" className="transition-opacity hover:opacity-60">
                {link}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <a
        href="#"
        className="relative flex items-center gap-2 rounded-md bg-black/[0.06] px-4 py-2.5 text-sm font-medium transition-colors hover:bg-black/[0.1]"
      >
        Latest Wins
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-red-500" />
      </a>
    </header>
  );
}
