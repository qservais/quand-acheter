"use client";
import { useEffect, useState } from "react";
import { oublier, visitePrecedente } from "@/lib/vus";
import { lire } from "@/lib/suivi";
import { nouvelles, prix } from "@/lib/prix";
import { suggestions, type Suggestions, type Carte } from "@/lib/suggestions";
import Name from "./Name";
import { enListe } from "../../config/types-produit.mjs";
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
type Rayon = { nom: string; produits: [string, string, string, number, 0 | 1][] };
// « Depuis votre visite du … » : les produits suivis qui ont une vraie promo pas encore vue (même règle que la pastille).
// Seulement pour qui revient un autre jour et suit des produits ; on ne charge que les paquets de prix et les rayons concernés.
async function depuis(): Promise<{ jour: string; cartes: Carte[] } | null> {
  const jour = visitePrecedente(), l = lire(); if (!jour || !l.length) return null;
  const m = await prix(l.map((x) => x.s)), nv = nouvelles(l, m).slice(0, 10); if (!nv.length) return null;
  const cats = [...new Set(nv.map((x) => m.get(x.s)![3]))];
  const rs = await Promise.all(cats.map((c) => fetch(`/api/rayon/${c}.json`).then((r) => (r.ok ? (r.json() as Promise<Rayon>) : null)).catch(() => null)));
  const fiche = new Map<string, [Rayon["produits"][number], string, string]>(); rs.forEach((r, i) => r?.produits.forEach((x) => fiche.set(x[0], [x, r.nom, cats[i]])));
  const cartes = nv.flatMap((x): Carte[] => { const f = fiche.get(x.s), e = m.get(x.s)!; if (!f || !f[0][2]) return []; const [p, rayon, c] = f, baisse = Math.round((x.p - e[0]) * 100) / 100;
    return [{ s: x.s, c, nom: p[1], img: p[2], prix: e[0], stock: true, rayon, tag: "Son prix le plus bas", pct: e[2], baisse: baisse > 0 ? baisse : undefined }]; });
  return cartes.length ? { jour, cartes } : null;
}
const quand = (j: string) => { const d = new Date(`${j}T12:00:00`); return d.toLocaleDateString("fr-BE", { day: "numeric", month: "long", ...(d.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) }); };
// Accueil, visiteur qui revient : ses produits suivis qui ont vraiment baissé, ses fiches récentes (avec la baisse depuis
// sa visite) et les baisses de ses rayons. L'historique reste dans le navigateur ; rien n'est affiché s'il n'y a rien à dire.
export default function PourVous() {
  const [l, setL] = useState<Suggestions | null>(null), [d, setD] = useState<{ jour: string; cartes: Carte[] } | null>(null);
  useEffect(() => { let fini = false; suggestions().then((x) => { if (!fini) setL(x); }); depuis().then((x) => { if (!fini) setD(x); }, () => {}); return () => { fini = true; }; }, []);
  if (!l && !d) return null;
  const carte = (x: Carte, suivi = false) => (<a key={x.s} href={`/produit/${x.s}/`} className="product">
    <span className="shot"><img src={x.img} alt="" width={300} height={300} loading="lazy" decoding="async" />{x.tag && <span className={`tag ${x.stock ? "good" : "none"}`}>{x.tag}</span>}</span>
    <span className="line1"><Name {...((n) => ({ type: n.type, name: n.nom }))(enListe(x.nom, x.c, true))} /><b>{eur(x.prix)}</b></span>
    {suivi ? <span className="delta down">{x.baisse ? `▼ ${eur(x.baisse)} depuis votre suivi` : `−${x.pct} % sous son prix habituel`}</span>
      : x.baisse ? <span className="delta down">▼ {eur(x.baisse)} depuis votre visite</span> : x.avant ? <span className="via">au lieu de {eur(x.avant)} d’habitude</span> : null}
  </a>);
  const deja = new Set(d?.cartes.map((x) => x.s)), vus = l?.vus.filter((x) => !deja.has(x.s)) ?? [];
  const non = <button type="button" onClick={() => { oublier(); setL(null); setD(null); }}>Ne plus retenir mes visites</button>;
  return (<>
    {d && <section className="pv pv-d full" aria-labelledby="pv-d">
      <div className="pv-h"><h2 id="pv-d">Depuis votre visite du {quand(d.jour)}</h2><p>{d.cartes.length > 1 ? `${d.cartes.length} produits que vous suivez sont au prix le plus bas que nous ayons relevé.` : "Un produit que vous suivez est au prix le plus bas que nous ayons relevé."}</p>{!l && non}</div>
      <div className="row pv-row" tabIndex={0} role="group" aria-label="Vos produits suivis en baisse">{d.cartes.map((x) => carte(x, true))}</div>
    </section>}
    {l && (vus.length > 0 || l.baisses.length > 0) && <section className="pv full" aria-labelledby="pv-t">
      <div className="pv-h"><h2 id="pv-t">Pour vous</h2><p>D’après les fiches consultées sur cet appareil. Rien ne nous est envoyé.</p>{non}</div>
      {vus.length > 0 && <><h3>Vus récemment</h3><div className="row pv-row" tabIndex={0} role="group" aria-label="Vus récemment">{vus.map((x) => carte(x))}</div></>}
      {l.baisses.length > 0 && <><h3>Baisses dans vos rayons</h3><div className="row pv-row" tabIndex={0} role="group" aria-label="Baisses dans vos rayons">{l.baisses.map((x) => carte(x))}</div></>}
    </section>}
  </>);
}
