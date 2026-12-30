"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { vitrine } from "@/lib/vitrine";
import { moinsChere } from "@/lib/prix-actuel";
import LogoMarchand from "./LogoMarchand";
// Magasins d'une fiche : offres rémunérées d'abord, puis par prix (voir vitrine). bol s'y ajoute avec son prix en direct ; sans prix, sa ligne mène à la recherche.
// Le magasin qui ne nous rémunère pas (sans url) vient après tous les liens payés (children : la ligne Amazon), en simple texte de comparaison : ni lien ni pilule.
// Sa ligne ressemblait aux autres sans être cliquable : 46 clics perdus du 15 au 21/12/2026, près d'un clic sur cinq de la liste.
export type Ligne = { id: string; name: string; url: string; rel: string; info: string; price: number; label: string; stock: boolean; store?: boolean; aff?: boolean };
type Bol = { prix: number; url: string; vendeur?: string };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const ligneBol = (b: Bol): Ligne => ({ id: "bol", name: "Bol", url: b.url, rel: "sponsored nofollow noopener", info: b.vendeur ? `En stock, vendu par ${b.vendeur}` : "En stock, prix en direct", price: b.prix, label: eur(b.prix), stock: true, aff: true });
export default function Offres({ slug, list, bol, sous, children }: { slug: string; list: Ligne[]; bol?: string; sous?: number | null; children?: ReactNode }) {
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
  const corps = (o: Ligne) => <><LogoMarchand nom={o.name} /><span className="po-n"><b>{o.name}{o === moins && <em>{rows.some((x) => x.store && x.price < o.price) ? "Le moins cher en stock" : "Le moins cher"}</em>}</b><small>{o.info}</small>{!o.url && <small>Prix relevé, pas de lien vers ce magasin</small>}</span><span className="po-p"><strong>{o.label}</strong>{o.stock && ici.length > 1 && o.price > lo && <small>+ {eur(Math.round((o.price - lo) * 100) / 100)}</small>}</span></>;
  const payees = rows.filter((o) => o.url);
  const autres = rows.filter((o) => !o.url).map((o) => <p key={o.id} className="po po-txt">{corps(o)}</p>);
  return (<>
    {gap > 0 && <p className="po-gap">{ici.length} magasins en stock, {eur(gap)} d’écart.</p>}
    {(payees.length > 0 || bol) && <ul className="po" aria-label="Offres" ref={ref}>
      {payees.map((o, i) => <li key={o.id} className={i === 0 && o.stock ? "top" : undefined}><a href={o.url} rel={o.rel} target="_blank" data-m={o.name} data-z="liste">{corps(o)}<span className="po-v">Voir <span aria-hidden="true">↗</span></span></a></li>)}
      {bol && !b && <li key="bol"><a href={bol} rel="sponsored nofollow noopener" target="_blank" data-m="Bol" data-z="liste"><LogoMarchand nom="Bol" /><span className="po-n"><b>Bol</b><small>Prix à vérifier chez Bol</small></span><span className="po-v">Voir le prix <span aria-hidden="true">↗</span></span></a></li>}
    </ul>}
    {autres}
    {children}
  </>);
}
// Barre d'achat de la fiche : le magasin en tête de la liste (vitrine), mise à jour quand le prix bol arrive en direct (évènement qa-bol d'Offres),
// pour ne jamais montrer deux « Le moins cher » différents sur le même écran. Fixe en bas au téléphone (.buybar) ; haut : la même, en ligne sous le titre,
// pour l'ordinateur (.pp-achat), où une fiche à variantes n'avait ni prix ni bouton d'achat au premier écran.
// secours : lien payé de recherche de la page (bol, Amazon.fr), sans prix connu.
export function Barre({ list, children, sous, secours, haut }: { list: Ligne[]; children?: ReactNode; sous?: number | null; secours?: { name: string; url: string } | null; haut?: boolean }) {
  const [b, set] = useState<Ligne | null>(null);
  useEffect(() => { const on = (e: Event) => { const l = (e as CustomEvent<{ ligne?: Ligne }>).detail?.ligne; if (l) set(l); }; addEventListener("qa-bol", on); return () => removeEventListener("qa-bol", on); }, []);
  const rows = b ? [...list.filter((o) => o.id !== "bol"), b] : list, top = vitrine(rows)[0];
  const cheap = [...rows].sort((a, c) => Number(c.stock) - Number(a.stock) || Number(!!c.store) - Number(!!a.store) || a.price - c.price)[0];
  if (!top) return null;
  // Haut de fiche : le prix dit toujours chez qui et quand ; un prix plus bas chez un magasin sans lien est dit aussi, sinon la jauge et l'avis citeraient un autre prix.
  const qui = (o: Ligne, etat: string) => haut ? <><small><strong>{o.name}</strong> · {o.info}</small>{cheap.stock && cheap.price < o.price && <small>{`Plus bas relevé aujourd’hui : ${cheap.label} chez ${cheap.name}`}</small>}</> : <small>{etat}</small>;
  const cls = haut ? "pp-achat" : "buybar", zone = haut ? "barre-haut" : "barre";
  // Magasin en tête sans lien (il ne nous rémunère pas) ou en rupture : le bouton mène au lien payé de secours. Le prix de ce marchand n'est pas connu :
  // le bouton dit « Voir le prix », et le prix affiché reste celui du magasin nommé à côté (le moins cher en stock, sinon celui en tête).
  if (secours && !(top.url && top.stock)) { const ici = moinsChere(rows), o = ici.stock ? ici : top;
    return (<div className={cls}><div><b className={o.stock ? undefined : "nul"}>{o.label}</b>{qui(o, o.stock ? `En stock chez ${o.name}` : o.label === "Indisponible" ? `Chez ${o.name}` : `Indisponible chez ${o.name}`)}</div><a className="pp-buy" href={secours.url} rel="sponsored nofollow noopener" target="_blank" data-m={secours.name} data-z={zone}>{haut ? "Voir le prix" : "Prix"} chez {secours.name} <span aria-hidden="true">↗</span></a>{children}</div>); }
  // Aucun lien payé sur la page : le bouton mène au suivi du prix de la fiche (bloc de décision), sous le même libellé que le bouton qui s'y trouve.
  if (!top.url) return (<div className={cls}><div><b className={top.stock ? undefined : "nul"}>{top.label}</b>{qui(top, top.stock ? "En stock" : "Indisponible")}</div><a className="pp-buy" href="#suivre" data-z="barre-alerte">Suivre ce prix</a>{children}</div>);
  return (<div className={cls}><div><b className={top.stock ? undefined : "nul"}>{top.label}</b>{qui(top, top.stock ? (rows.length < 2 || top.price > cheap.price || (sous != null && sous < top.price) ? "En stock" : rows.some((x) => x.store && x.price < top.price) ? "Le moins cher en stock" : "Le moins cher") : "Indisponible")}</div><a className="pp-buy" href={top.url} rel={top.rel} target="_blank" data-m={top.name} data-z={zone}>{top.stock ? "Voir" : "Vérifier"} chez {top.name} <span aria-hidden="true">↗</span></a>{children}</div>);
}
