"use client";
import { useEffect } from "react";
// En-tête au défilement. Les blocs ne s'animent plus à l'arrivée à l'écran : le contenu est là tout de suite.
export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    // Image refusée par le marchand : on essaie l'autre taille, sinon on masque l'icône cassée.
    const fix = (i: HTMLImageElement) => { if (i.srcset) i.srcset = ""; else i.style.visibility = "hidden"; };
    const onError = (e: Event) => { if (e.target instanceof HTMLImageElement) fix(e.target); };
    document.addEventListener("error", onError, true);
    document.querySelectorAll("img").forEach((i) => { if (i.complete && i.currentSrc && !i.naturalWidth) fix(i); });
    const tick = () => {
      root.dataset.scrolled = scrollY > 60 ? "1" : "0";
    };
    tick();
    requestAnimationFrame(() => { root.dataset.ready = "1"; });
    addEventListener("scroll", tick, { passive: true });
    return () => { document.removeEventListener("error", onError, true); removeEventListener("scroll", tick); };
  }, []);
  return null;
}
