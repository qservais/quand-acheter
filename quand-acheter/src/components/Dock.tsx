"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Search from "./Search";
import Icon from "./Icon";
const L = [["/baisses/", "Baisses du jour", "baisses"], ["/moins-cher/", "Moins cher ailleurs", "moins-cher"], ["/comparer/", "Comparer", "comparer"], ["/quand-acheter/", "Quand acheter", "quand"], ["/mes-produits/", "Mes produits", "suivis"], ["/ajouter/", "Faire suivre un produit", "ajouter"]] as const;
// Raccourcis toujours à portée. S'ouvre et se ferme sans JavaScript (popover natif).
export default function Dock() {
  const p = usePathname(), ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return;
    const on = (e: Event) => { if ((e as ToggleEvent).newState === "open" && matchMedia("(hover:hover)").matches) d.querySelector<HTMLInputElement>("input[type=search]")?.focus(); };
    d.addEventListener("toggle", on); return () => d.removeEventListener("toggle", on); }, []);
  return (<>
    <button type="button" className="dock-b" popoverTarget="raccourcis" aria-haspopup="dialog" aria-label="Raccourcis"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 5 14h6l-1 7 9-12h-6z" /></svg><span>Raccourcis</span></button>
    <div id="raccourcis" ref={ref} popover="auto" role="dialog" aria-label="Raccourcis" className="dock">
      <button type="button" className="dock-x" popoverTarget="raccourcis" popoverTargetAction="hide" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      <Search id="dq" />
      <nav aria-label="Raccourcis">{L.map(([h, l, d]) => <a key={h} href={h} aria-current={p.startsWith(h.slice(0, -1)) ? "page" : undefined}><Icon id={d} /><span>{l}</span></a>)}</nav>
    </div></>);
}
