"use client";
import { useEffect } from "react";
// En-tête au défilement, et apparition des blocs là où les animations liées au défilement manquent.
export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let wait: HTMLElement[] = [];
    if (!still && !CSS.supports("animation-timeline: view()")) {
      wait = [...document.querySelectorAll<HTMLElement>(".products .product, .bento a, .guides a, .row, .season-wrap, .foot-mark")].filter((e) => e.getBoundingClientRect().top > innerHeight);
      wait.forEach((e) => e.classList.add("pre"));
    }
    const tick = () => {
      root.dataset.scrolled = scrollY > 60 ? "1" : "0";
      wait = wait.filter((e) => { if (e.getBoundingClientRect().top > innerHeight * 0.95) return true; e.classList.add("seen"); e.classList.remove("pre"); return false; });
    };
    tick();
    requestAnimationFrame(() => { root.dataset.ready = "1"; });
    addEventListener("scroll", tick, { passive: true });
    return () => { removeEventListener("scroll", tick); wait.forEach((e) => e.classList.remove("pre")); };
  }, []);
  return null;
}
