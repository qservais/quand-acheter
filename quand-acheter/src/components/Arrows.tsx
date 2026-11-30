"use client";
import { useEffect, useRef, useState } from "react";
// Flèches de défilement à la souris : elles pilotent la bande visible désignée par `of`, et disparaissent quand tout tient à l'écran.
export default function Arrows({ of, label }: { of: string; label: string }) {
  const [s, set] = useState({ on: false, l: false, r: false });
  const cur = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const all = [...document.querySelectorAll<HTMLElement>(of)];
    const read = () => {
      const e = (cur.current = all.find((x) => x.clientWidth > 0) ?? null), max = e ? e.scrollWidth - e.clientWidth : 0, x = e?.scrollLeft ?? 0;
      const n = { on: max > 4, l: x > 4, r: x < max - 4 };
      set((o) => (o.on === n.on && o.l === n.l && o.r === n.r ? o : n));
    };
    const ro = new ResizeObserver(read);
    all.forEach((e) => { ro.observe(e); e.addEventListener("scroll", read, { passive: true }); });
    read();
    return () => { ro.disconnect(); all.forEach((e) => e.removeEventListener("scroll", read)); };
  }, [of]);
  const go = (d: 1 | -1) => cur.current?.scrollBy({ left: d * cur.current.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  // aria-disabled plutôt que disabled : le focus clavier ne se perd pas en bout de course.
  return (<div className="arrows" data-on={s.on || undefined} role="group" aria-label={label}>
    <button type="button" aria-label="Précédent" aria-disabled={!s.l} onClick={() => s.l && go(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
    <button type="button" aria-label="Suivant" aria-disabled={!s.r} onClick={() => s.r && go(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
  </div>);
}
