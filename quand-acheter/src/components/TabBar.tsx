"use client";
import { usePathname } from "next/navigation";
const T = [["/", "Accueil", "M3 11 12 4l9 7v9h-6v-6H9v6H3z"], ["/produits/", "Produits", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"], ["/produits/#f", "Chercher", "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500 21 21"], ["/guides/", "Guides", "M5 4h14v16H5zM9 9h6M9 13h6"], ["/calendrier/", "Calendrier", "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"]] as const;
// Navigation au pouce, sur téléphone.
export default function TabBar() {
  const p = usePathname();
  return (<nav className="tabbar" aria-label="Navigation principale">{T.map(([h, l, d]) => { const on = h !== "/produits/#f" && (h === "/" ? p === "/" : p.startsWith(h.replace(/\/$/, "")));
    return <a key={l} href={h} aria-current={on ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>{l}</a>; })}</nav>);
}
