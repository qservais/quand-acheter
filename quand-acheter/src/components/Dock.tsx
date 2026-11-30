"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Search from "./Search";
const L = [["/baisses/", "Baisses du jour", "M3 6l7 7 4-4 7 7M21 10v6h-6"], ["/moins-cher/", "Moins cher ailleurs", "M4 9 6 4h12l2 5M4 9h16M5 9v11h14V9M9 20v-6h6v6"], ["/comparer/", "Comparer", "M8 4v16M16 4v16M4 8h8M12 16h8"], ["/quand-acheter/", "Quand acheter", "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"], ["/idees-cadeaux/", "Idées cadeaux", "M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9C8 9 7 4 9.500 4S12 9 12 9s0-5 2.500-5S16 9 12 9"], ["/ajouter/", "Faire suivre un produit", "M12 5v14M5 12h14"]] as const;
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
      <nav aria-label="Raccourcis">{L.map(([h, l, d]) => <a key={h} href={h} aria-current={p.startsWith(h.slice(0, -1)) ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg><span>{l}</span></a>)}</nav>
    </div></>);
}
