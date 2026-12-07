"use client";
import { useEffect, useRef, useState } from "react";
import { basculer, ecouter, suivi } from "@/lib/suivi";
// Le marque-page part du bouton et rejoint « Mes produits » dans l'en-tête, en arc ; le compteur rebondit à l'arrivée.
function envoler(de: SVGSVGElement) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const cible = [...document.querySelectorAll<HTMLElement>("[data-suivis]")].find((e) => e.getBoundingClientRect().width > 0);
  if (!cible) return;
  const a = de.getBoundingClientRect(), b = cible.getBoundingClientRect(), dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const x = document.createElement("div"), y = de.cloneNode(true) as SVGSVGElement;
  x.className = "vol"; x.setAttribute("aria-hidden", "true"); Object.assign(x.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  x.append(y); document.body.append(x);
  const t = Math.min(900, 520 + Math.hypot(dx, dy) * 0.35);
  // La verticale part vite et la latérale accélère à la fin : le marque-page monte, puis file vers l.en-tête, en courbe.
  x.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration: t, easing: "cubic-bezier(.55,0,.8,.55)", fill: "forwards" });
  y.animate([{ transform: "translateY(0) scale(1) rotate(0)" }, { transform: `translateY(${dy}px) scale(.55) rotate(-14deg)` }], { duration: t, easing: "cubic-bezier(.2,.85,.4,1)", fill: "forwards" })
    .finished.then(() => { x.remove(); cible.animate([{ scale: 1 }, { scale: 1.4 }, { scale: 1 }], { duration: 450, easing: "cubic-bezier(.3,1.6,.5,1)" }); }, () => x.remove());
}
// Bouton « Suivre » d'une fiche. Absent sans JavaScript.
export default function Follow({ slug, price }: { slug: string; price: number }) {
  const [on, set] = useState<boolean | null>(null), ic = useRef<SVGSVGElement>(null);
  useEffect(() => { const f = () => set(suivi(slug)); f(); return ecouter(f); }, [slug]);
  if (on === null) return null;
  const clic = () => { if (!on && ic.current) envoler(ic.current); basculer(slug, price); };
  return <div className="fol"><button type="button" className="remind" aria-pressed={on} onClick={clic}><svg ref={ic} viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-5-6 5z" /></svg>{on ? "Suivi" : "Suivre ce prix"}</button>{on && <a href="/mes-produits/">Voir mes produits suivis</a>}</div>;
}
