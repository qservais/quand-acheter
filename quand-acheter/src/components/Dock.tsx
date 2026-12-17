"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { tel } from "@/lib/ouvrir";
import Search from "./Search";
import type { Souvent } from "@/lib/souvent";
import Icon from "./Icon";
const L = [["/comparer/", "Comparer", "comparer"], ["/baisses/", "Baisses du jour", "baisses"], ["/quand-acheter/", "Quand acheter", "quand"], ["/mes-produits/", "Mes produits", "suivis"], ["/moins-cher/", "Moins cher ailleurs", "moins-cher"], ["/ajouter/", "Faire suivre un produit", "ajouter"]] as const;
// Ordinateur : la bulle en bas à droite ne garde que les outils, la recherche est dans l’en-tête. Téléphone : panneau de recherche plein écran, outils dessous. Raccourcis et « Souvent cherchés » dans l'ordre de l'usage réel (pilote/usage-lecture.mjs), mêmes liens. S'ouvre et se ferme sans JavaScript (popover natif).
// Téléphone : plein écran, champ fixe en haut ; la hauteur suit l'espace laissé par le clavier, rien ne se déplace.
export default function Dock({ souvent }: { souvent: Souvent }) {
  const p = usePathname(), ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return;
    const v = window.visualViewport, fit = () => { if (!v || !tel()) { d.style.removeProperty("--vh"); d.style.removeProperty("--vt"); return; } d.style.setProperty("--vh", `${Math.round(v.height)}px`); d.style.setProperty("--vt", `${Math.round(v.offsetTop)}px`); };
    const on = (e: Event) => { const open = (e as ToggleEvent).newState === "open";
      // Ordinateur : le focus entre dans le panneau (premier raccourci), sinon il reste sur le bouton derrière (WCAG 2.4.3).
      if (open) { fit(); v?.addEventListener("resize", fit); v?.addEventListener("scroll", fit); if (!tel() && !d.contains(document.activeElement)) d.querySelector<HTMLElement>(".dock-in a")?.focus(); }
      else { v?.removeEventListener("resize", fit); v?.removeEventListener("scroll", fit); } };
    // Le panneau naît du bouton qui l'ouvre (loupe flottante, loupe de l'en-tête, onglet, champ de l'accueil) : centre du déclencheur en variables CSS (ux-espace.css).
    let src: Element | null = null, t = 0; const vise = (e: Event) => { src = e.target as Element; t = Date.now(); };
    const avant = (e: Event) => { if ((e as ToggleEvent).newState !== "open") return; const de = (e as ToggleEvent & { source?: Element | null }).source ?? (Date.now() - t < 1500 ? src : null) ?? document.activeElement;
      const r = de && de !== document.body && !d.contains(de) ? de.getBoundingClientRect() : null, h = document.documentElement;
      if (!r?.width) return ["--ox", "--oy", "--dx", "--dy"].forEach((k) => d.style.removeProperty(k));
      const x = r.left + r.width / 2, y = r.top + r.height / 2; d.style.setProperty("--ox", `${Math.round(x)}px`); d.style.setProperty("--oy", `${Math.round(y)}px`); d.style.setProperty("--dx", `${Math.round(h.clientWidth - x)}px`); d.style.setProperty("--dy", `${Math.round(h.clientHeight - y)}px`); };
    document.addEventListener("pointerdown", vise, { capture: true, passive: true }); d.addEventListener("beforetoggle", avant);
    d.addEventListener("toggle", on); return () => { d.removeEventListener("toggle", on); d.removeEventListener("beforetoggle", avant); document.removeEventListener("pointerdown", vise, { capture: true }); v?.removeEventListener("resize", fit); v?.removeEventListener("scroll", fit); }; }, []);
  return (<>
    <button type="button" className="dock-b" popoverTarget="raccourcis" aria-haspopup="dialog" aria-label="Outils"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="2" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="2" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="2" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="3.25" /></svg><span className="dock-t" aria-hidden="true">Outils</span></button>
    <div id="raccourcis" ref={ref} popover="auto" role="dialog" aria-label="Recherche et raccourcis" className="dock">
      <button type="button" className="dock-x" popoverTarget="raccourcis" popoverTargetAction="hide" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path className="dx" d="M6 6l12 12M18 6 6 18" /><path className="db" d="M15 5l-7 7 7 7" /></svg></button>
      <p className="dock-h">Outils</p>
      <Search id="dq" souvent={souvent} />
      <div className="dock-in"><nav aria-label="Raccourcis">{L.map(([h, l, d]) => <a key={h} href={h} aria-current={p.startsWith(h.slice(0, -1)) ? "page" : undefined}><Icon id={d} /><span>{l}</span></a>)}</nav>
        <div className="dock-f"><b>Souvent cherchés</b><div className="chips">{souvent.map(([s, l]) => <a key={s} href={`/quand-acheter/${s}/`}>{l}</a>)}</div></div></div>
    </div></>);
}
