"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { tel } from "@/lib/ouvrir";
import Search from "./Search";
import Icon from "./Icon";
const L = [["/baisses/", "Baisses du jour", "baisses"], ["/moins-cher/", "Moins cher ailleurs", "moins-cher"], ["/comparer/", "Comparer", "comparer"], ["/quand-acheter/", "Quand acheter", "quand"], ["/mes-produits/", "Mes produits", "suivis"], ["/ajouter/", "Faire suivre un produit", "ajouter"]] as const;
// Exemples tapés lettre à lettre dans la barre de recherche (ordinateur, au survol).
const EX = ["iPhone 17", "PS5", "AirPods Pro", "Dyson V15", "TV OLED", "LEGO Star Wars", "Cartes Pokémon", "Apple Watch", "Switch 2"];
const F = [["iphone", "iPhone"], ["ps5", "PS5"], ["airpods", "AirPods"], ["macbook", "MacBook"], ["tv-oled", "TV Oled"], ["apple-watch", "Apple Watch"], ["dyson", "Dyson"], ["switch-2", "Switch 2"]] as const;
// Raccourcis et recherche, toujours à portée. S'ouvre et se ferme sans JavaScript (popover natif).
// Téléphone : plein écran, champ fixe en haut ; la hauteur suit l'espace laissé par le clavier, rien ne se déplace.
export default function Dock() {
  const p = usePathname(), ref = useRef<HTMLDivElement>(null), w = useRef<HTMLSpanElement>(null), tour = useRef(0);
  // Survol : la barre s'allonge et des recherches d'exemple s'écrivent puis s'effacent, en boucle, jusqu'à ce que la souris s'en aille.
  const ecrire = () => { const el = w.current; if (!el || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const id = ++tour.current; let i = Math.floor(Math.random() * EX.length), n = 0, efface = false;
    const pas = () => { if (id !== tour.current) return; const m = EX[i % EX.length];
      if (!efface) { el.textContent = m.slice(0, ++n); if (n < m.length) return void setTimeout(pas, 75 + Math.random() * 60); efface = true; return void setTimeout(pas, 1400); }
      el.textContent = m.slice(0, --n); if (n > 0) return void setTimeout(pas, 35); efface = false; i++; setTimeout(pas, 300); };
    setTimeout(pas, 350); };
  const stop = () => { tour.current++; if (w.current) w.current.textContent = ""; };
  useEffect(() => { const d = ref.current; if (!d) return;
    const v = window.visualViewport, fit = () => { if (!v || !tel()) { d.style.removeProperty("--vh"); d.style.removeProperty("--vt"); return; } d.style.setProperty("--vh", `${Math.round(v.height)}px`); d.style.setProperty("--vt", `${Math.round(v.offsetTop)}px`); };
    const on = (e: Event) => { const open = (e as ToggleEvent).newState === "open";
      if (open) { fit(); v?.addEventListener("resize", fit); v?.addEventListener("scroll", fit); if (matchMedia("(hover:hover)").matches) d.querySelector<HTMLInputElement>("input[type=search]")?.focus(); }
      else { v?.removeEventListener("resize", fit); v?.removeEventListener("scroll", fit); } };
    d.addEventListener("toggle", on); return () => { d.removeEventListener("toggle", on); v?.removeEventListener("resize", fit); v?.removeEventListener("scroll", fit); }; }, []);
  return (<>
    <button type="button" className="dock-b" popoverTarget="raccourcis" aria-haspopup="dialog" aria-label="Rechercher" onMouseEnter={ecrire} onMouseLeave={stop} onClick={stop}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21" /></svg><span className="dock-t" aria-hidden="true">Rechercher<span className="dock-w" ref={w} /></span></button>
    <div id="raccourcis" ref={ref} popover="auto" role="dialog" aria-label="Recherche et raccourcis" className="dock">
      <button type="button" className="dock-x" popoverTarget="raccourcis" popoverTargetAction="hide" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path className="dx" d="M6 6l12 12M18 6 6 18" /><path className="db" d="M15 5l-7 7 7 7" /></svg></button>
      <Search id="dq" />
      <div className="dock-in"><nav aria-label="Raccourcis">{L.map(([h, l, d]) => <a key={h} href={h} aria-current={p.startsWith(h.slice(0, -1)) ? "page" : undefined}><Icon id={d} /><span>{l}</span></a>)}</nav>
        <div className="dock-f"><b>Souvent cherchés</b><div className="chips">{F.map(([s, l]) => <a key={s} href={`/quand-acheter/${s}/`}>{l}</a>)}</div></div></div>
    </div></>);
}
