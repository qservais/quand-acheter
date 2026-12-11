"use client";
import { usePathname } from "next/navigation";
import { ouvrir } from "@/lib/ouvrir";
const T = [["/", "Accueil", "M3 11 12 4l9 7v9h-6v-6H9v6H3z"], ["/produits/", "Produits", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"], ["/baisses/", "Baisses", "M3 6l7 7 4-4 7 7M21 10v6h-6"], ["/produits/#f", "Chercher", "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500 21 21"]]  as const;
// Navigation au pouce, sur téléphone : une pilule flottante, les icônes seules (le nom reste lu par les lecteurs d'écran).
export default function TabBar() {
  const p = usePathname();
  return (<nav className="tabbar" aria-label="Navigation principale">{T.map(([h, l, d]) => { const on = h !== "/produits/#f" && (h === "/" ? p === "/" : p.startsWith(h.replace(/\/$/, "")));
    return <a key={l} href={h} onClick={l === "Chercher" ? (e) => { if (ouvrir()) e.preventDefault(); } : undefined} aria-current={on ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg><span className="sr">{l}</span></a>; })}<button type="button" popoverTarget="menu" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path className="tb-m" d="M4 8h16M4 16h16" /><path className="tb-x" d="M6 6l12 12M18 6 6 18" /></svg><span className="sr tb-sm">Menu</span><span className="sr tb-sx">Fermer le menu</span></button></nav>);
}
