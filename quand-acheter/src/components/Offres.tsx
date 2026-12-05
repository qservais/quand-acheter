"use client";
import { useEffect, useRef, useState } from "react";
import { vitrine } from "@/lib/vitrine";
import LogoMarchand from "./LogoMarchand";
// Magasins d'une fiche, du moins cher au plus cher, partenaires proches du meilleur prix en tête (voir vitrine). bol s'y ajoute avec son prix en direct ; sans prix, sa ligne mène à la recherche.
export type Ligne = { id: string; name: string; url: string; rel: string; info: string; price: number; label: string; stock: boolean; store?: boolean; aff?: boolean };
type Bol = { prix: number; url: string; vendeur?: string };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
export default function Offres({ slug, list, bol }: { slug: string; list: Ligne[]; bol?: string }) {
  const [b, set] = useState<Bol | null>(null), ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!bol || !ref.current) return; let on = true;
    // Demandé seulement quand la liste est à l'écran, pour ménager l'API.
    const io = new IntersectionObserver((e) => { if (!e.some((x) => x.isIntersecting)) return; io.disconnect(); load(); });
    const load = () => fetch(`/api/bol?fiche=${encodeURIComponent(slug)}`).then((r) => (r.status === 200 ? r.json() : null)).then((x) => { if (on && x?.prix > 0 && /^https:\/\/partner\.bol\.com\//.test(x.url)) { set(x); dispatchEvent(new CustomEvent("qa-bol", { detail: { prix: x.prix, nom: x.vendeur ? "Bol (vendeur tiers)" : "Bol" } })); } }).catch(() => {});
    io.observe(ref.current);
    return () => { on = false; io.disconnect(); };
  }, [slug, bol]);
  const rows: Ligne[] = vitrine(b ? [...list, { id: "bol", name: "Bol", url: b.url, rel: "sponsored nofollow noopener", info: b.vendeur ? `En stock, vendu par ${b.vendeur}` : "En stock, prix en direct", price: b.prix, label: eur(b.prix), stock: true, aff: true }] : list);
  const ici = rows.filter((o) => o.stock), lo = Math.min(...ici.map((o) => o.price)), hi = Math.max(...ici.map((o) => o.price)), gap = ici.length > 1 ? Math.round((hi - lo) * 100) / 100 : 0;
  const moins = rows.length > 1 ? ici.find((o) => o.price === lo) : undefined; // « Le moins cher » reste sur le vrai moins cher
  return (<>
    <ul className="po" aria-label="Offres" ref={ref}>
      {rows.map((o, i) => <li key={o.id} className={i === 0 && o.stock ? "top" : undefined}><a href={o.url} rel={o.rel} target="_blank" data-m={o.name} data-z="liste"><LogoMarchand nom={o.name} /><span><b>{o.name}{o === moins && <em>{rows.some((x) => x.store && x.price < o.price) ? "Le moins cher en stock" : "Le moins cher"}</em>}</b><small>{o.info}</small></span><strong>{o.label}</strong><i aria-hidden="true">↗</i></a></li>)}
      {bol && !b && <li key="bol"><a href={bol} rel="sponsored nofollow noopener" target="_blank" data-m="Bol" data-z="liste"><LogoMarchand nom="Bol" /><span><b>Bol</b><small>Voir le prix chez Bol</small></span><i aria-hidden="true">↗</i></a></li>}
    </ul>
    {gap > 0 && <p className="po-gap">{eur(gap)} d’écart entre le moins cher et le plus cher.</p>}
  </>);
}
