"use client";
import { useEffect } from "react";
// Listes horizontales : au trackpad, en bout de course, la liste résiste un peu puis revient (comme au doigt sur téléphone).
// Chrome et Edge seulement : Safari et Firefox ont déjà cet effet. Écouteur passif, jamais de preventDefault, translation seule.
const L = ".row,.rail,.gt-grid,.gc-row,.pp-thumbs,.rayons,.chips,.jump,.site-head nav,[data-elastique]";
export default function Espace() {
  useEffect(() => {
    if ("GestureEvent" in window || CSS.supports("-moz-appearance", "none")) return;
    const calme = matchMedia("(prefers-reduced-motion:reduce)");
    let el: HTMLElement | null = null, sens = 0, cumul = 0, fin = 0;
    const lache = () => { const e = el; clearTimeout(fin); if (!e) return; el = null; const x = parseFloat(e.style.translate) || 0; e.style.translate = ""; e.style.willChange = "";
      if (x) e.animate([{ translate: `${x}px 0` }, { translate: "0 0" }], { duration: 250, easing: "cubic-bezier(.25,1,.5,1)" }); };
    const roue = (ev: WheelEvent) => {
      const dx = ev.deltaX;
      if (calme.matches || ev.ctrlKey || Math.abs(dx) <= Math.abs(ev.deltaY)) return void (el && lache());
      const t = (ev.target as Element).closest?.<HTMLElement>(L);
      if (!t || t.scrollWidth <= t.clientWidth + 1) return void (el && lache());
      if (el && (el !== t || Math.sign(dx) !== sens || Math.abs(dx) < 1.5)) return lache(); // demi-tour, autre liste ou fin de l'élan : retour
      if (!el) { const s = t.scrollLeft <= 0 && dx < 0 ? -1 : t.scrollLeft + t.clientWidth >= t.scrollWidth - 1 && dx > 0 ? 1 : 0; if (!s) return; el = t; sens = s; cumul = 0; t.style.willChange = "translate"; }
      cumul += Math.abs(dx); t.style.translate = `${-sens * 40 * Math.tanh(cumul / 120)}px 0`;
      clearTimeout(fin); fin = window.setTimeout(lache, 120);
    };
    document.addEventListener("wheel", roue, { passive: true });
    return () => { document.removeEventListener("wheel", roue); lache(); };
  }, []);
  return null;
}
