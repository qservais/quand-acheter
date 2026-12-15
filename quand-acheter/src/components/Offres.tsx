"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { vitrine } from "@/lib/vitrine";
import LogoMarchand from "./LogoMarchand";
// Magasins d'une fiche : offres rémunérées d'abord, puis par prix (voir vitrine). Une ligne sans url (magasin qui ne nous rémunère pas) reste en texte, sans lien. bol s'y ajoute avec son prix en direct ; sans prix, sa ligne mène à la recherche.
export type Ligne = { id: string; name: string; url: string; rel: string; info: string; price: number; label: string; stock: boolean; store?: boolean; aff?: boolean };
type Bol = { prix: number; url: string; vendeur?: string };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const ligneBol = (b: Bol): Ligne => ({ id: "bol", name: "Bol", url: b.url, rel: "sponsored nofollow noopener", info: b.vendeur ? `En stock, vendu par ${b.vendeur}` : "En stock, prix en direct", price: b.prix, label: eur(b.prix), stock: true, aff: true });
export default function Offres({ slug, list, bol, sous }: { slug: string; list: Ligne[]; bol?: string; sous?: number | null }) {
  const [b, set] = useState<Bol | null>(null), ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!bol || !ref.current) return; let on = true;
    // Demandé seulement quand la liste est à l'écran, pour ménager l'API.
    const io = new IntersectionObserver((e) => { if (!e.some((x) => x.isIntersecting)) return; io.disconnect(); load(); });
    // L'évènement qa-bol porte aussi la ligne bol : la courbe (PriceChart) et la barre d'achat (Barre) suivent le même prix que la liste.
    const load = () => fetch(`/api/bol?fiche=${encodeURIComponent(slug)}`).then((r) => (r.status === 200 ? r.json() : null)).then((x) => { if (on && x?.prix > 0 && /^https:\/\/partner\.bol\.com\//.test(x.url)) { set(x); dispatchEvent(new CustomEvent("qa-bol", { detail: { prix: x.prix, nom: x.vendeur ? "Bol (vendeur tiers)" : "Bol", ligne: ligneBol(x) } })); } }).catch(() => {});
    io.observe(ref.current);
    return () => { on = false; io.disconnect(); };
  }, [slug, bol]);
  const rows: Ligne[] = vitrine(b ? [...list, ligneBol(b)] : list);
  const ici = rows.filter((o) => o.stock), lo = Math.min(...ici.map((o) => o.price)), hi = Math.max(...ici.map((o) => o.price)), gap = ici.length > 1 ? Math.round((hi - lo) * 100) / 100 : 0;
  const moins = rows.length > 1 && !(sous != null && sous < lo) ? ici.find((o) => o.price === lo) : undefined; // « Le moins cher » reste sur le vrai moins cher
  return (<>
    <ul className="po" aria-label="Offres" ref={ref}>
      {rows.map((o, i) => <li key={o.id} className={i === 0 && o.stock && o.url ? "top" : undefined}><a {...(o.url ? { href: o.url, rel: o.rel, target: "_blank", "data-m": o.name, "data-z": "liste" } : {})}><LogoMarchand nom={o.name} /><span><b>{o.name}{o === moins && <em>{rows.some((x) => x.store && x.price < o.price) ? "Le moins cher en stock" : "Le moins cher"}</em>}</b><small>{o.info}</small></span><strong>{o.label}</strong>{o.url && <i aria-hidden="true">↗</i>}</a></li>)}
      {bol && !b && <li key="bol"><a href={bol} rel="sponsored nofollow noopener" target="_blank" data-m="Bol" data-z="liste"><LogoMarchand nom="Bol" /><span><b>Bol</b><small>Voir le prix chez Bol</small></span><i aria-hidden="true">↗</i></a></li>}
    </ul>
    {gap > 0 && <p className="po-gap">{eur(gap)} d’écart entre le moins cher et le plus cher.</p>}
  </>);
}
// Barre d'achat fixe de la fiche : le magasin en tête de la liste (vitrine), mise à jour quand le prix bol arrive en direct (évènement qa-bol d'Offres),
// pour ne jamais montrer deux « Le moins cher » différents sur le même écran.
export function Barre({ list, children, sous }: { list: Ligne[]; children?: ReactNode; sous?: number | null }) {
  const [b, set] = useState<Ligne | null>(null);
  useEffect(() => { const on = (e: Event) => { const l = (e as CustomEvent<{ ligne?: Ligne }>).detail?.ligne; if (l) set(l); }; addEventListener("qa-bol", on); return () => removeEventListener("qa-bol", on); }, []);
  const rows = b ? [...list.filter((o) => o.id !== "bol"), b] : list, top = vitrine(rows)[0];
  const cheap = [...rows].sort((a, c) => Number(c.stock) - Number(a.stock) || Number(!!c.store) - Number(!!a.store) || a.price - c.price)[0];
  if (!top) return null;
  // Aucune offre rémunérée : pas de lien vers un magasin, le bouton mène à l'alerte prix de la fiche (section « Où l'acheter »).
  if (!top.url) return (<div className="buybar"><div><b>{top.label}</b><small>{top.stock ? "En stock" : "Indisponible"}</small></div><a className="pp-buy" href="#ou" data-z="barre-alerte">Créer une alerte prix</a>{children}</div>);
  return (<div className="buybar"><div><b>{top.label}</b><small>{top.stock ? (rows.length < 2 || top.price > cheap.price || (sous != null && sous < top.price) ? "En stock" : rows.some((x) => x.store && x.price < top.price) ? "Le moins cher en stock" : "Le moins cher") : "Indisponible"}</small></div><a className="pp-buy" href={top.url} rel={top.rel} target="_blank" data-m={top.name} data-z="barre">{top.stock ? "Voir" : "Vérifier"} chez {top.name} <span aria-hidden="true">↗</span></a>{children}</div>);
}
