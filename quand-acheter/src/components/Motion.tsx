"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
// En-tête au défilement, et apparition des blocs là où les animations liées au défilement manquent.
export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    // Image refusée par le marchand : on essaie l'autre taille, sinon on masque l'icône cassée.
    const fix = (i: HTMLImageElement) => { if (i.srcset) i.srcset = ""; else i.style.visibility = "hidden"; };
    const onError = (e: Event) => { if (e.target instanceof HTMLImageElement) fix(e.target); };
    document.addEventListener("error", onError, true);
    document.querySelectorAll("img").forEach((i) => { if (i.complete && i.currentSrc && !i.naturalWidth) fix(i); });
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
    return () => { document.removeEventListener("error", onError, true); removeEventListener("scroll", tick); wait.forEach((e) => e.classList.remove("pre")); };
  }, []);
  // Graphique de prix et verdict encore sous l'écran : dévoilés par un masque à leur arrivée, une seule fois (ux-focus.css).
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll<HTMLElement>(".qc-plot, .pp-call")].filter((e) => e.getBoundingClientRect().top > innerHeight);
    const end = (e: AnimationEvent) => { const t = e.target as HTMLElement; if (e.animationName === "msk") t.classList.remove("msk-in"); };
    const io = new IntersectionObserver((l) => l.forEach(({ isIntersecting, target: e }) => { if (!isIntersecting) return; io.unobserve(e); e.classList.replace("msk-pre", "msk-in"); }), { threshold: 0.2 });
    els.forEach((e) => { e.classList.add("msk-pre"); e.addEventListener("animationend", end); io.observe(e); });
    return () => { io.disconnect(); els.forEach((e) => { e.classList.remove("msk-pre", "msk-in"); e.removeEventListener("animationend", end); }); };
  }, [path]);
  return null;
}
