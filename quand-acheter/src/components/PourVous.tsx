"use client";
import { useEffect, useState } from "react";
import { lire, oublier } from "@/lib/vus";
import Name from "./Name";
type Rayon = { nom: string; produits: [string, string, string, number, 0 | 1][]; baisses: [string, number, number][] };
type Carte = { s: string; nom: string; img: string; prix: number; stock: boolean; tag?: string; avant?: number; baisse?: number };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
// Accueil, visiteur qui revient : ses fiches récentes (avec la baisse depuis sa visite) et les baisses de ses rayons.
// L'historique reste dans le navigateur ; on ne télécharge que les petits fichiers des rayons concernés.
export default function PourVous() {
  const [l, setL] = useState<{ vus: Carte[]; baisses: Carte[] } | null>(null);
  useEffect(() => {
    const vus = lire(); if (!vus.length) return;
    // Rayons pesés par la récence des visites ; les fiches affichées ont besoin de leur rayon.
    const poids = new Map<string, number>(); vus.forEach((v, i) => poids.set(v.c, (poids.get(v.c) ?? 0) + 1 / (1 + i)));
    const top = [...poids].sort((a, b) => b[1] - a[1]).map(([c]) => c), cats = [...new Set([...top.slice(0, 3), ...vus.slice(0, 8).map((v) => v.c)])].slice(0, 6);
    let fini = false;
    Promise.all(cats.map((c) => fetch(`/api/rayon/${c}.json`).then((r) => (r.ok ? (r.json() as Promise<Rayon>) : null)).catch(() => null))).then((rs) => {
      if (fini) return;
      const par = new Map(cats.map((c, i) => [c, rs[i]])), fiche = new Map<string, Rayon["produits"][number]>();
      rs.forEach((r) => r?.produits.forEach((x) => fiche.set(x[0], x)));
      const deja = new Set(vus.map((v) => v.s));
      const cartesVues = vus.slice(0, 8).flatMap((v): Carte[] => { const x = fiche.get(v.s); if (!x || !x[2]) return [];
        const baisse = x[4] && v.p > 0 && x[3] < v.p - 0.5 ? Math.round((v.p - x[3]) * 100) / 100 : undefined;
        return [{ s: x[0], nom: x[1], img: x[2], prix: x[3], stock: !!x[4], baisse, tag: !x[4] ? "Indisponible" : baisse ? "Moins cher qu’à votre visite" : undefined }]; });
      // Une baisse de chaque rayon à tour de rôle, du rayon le plus consulté au moins consulté.
      const files = top.filter((c) => par.get(c)).map((c) => par.get(c)!.baisses.filter((b) => !deja.has(b[0]))), cartesBaisses: Carte[] = [];
      for (let i = 0; cartesBaisses.length < 10 && files.some((f) => f[i]); i++) for (const f of files) { const b = f[i], x = b && fiche.get(b[0]);
        if (x && x[2] && cartesBaisses.length < 10) cartesBaisses.push({ s: x[0], nom: x[1], img: x[2], prix: x[3], stock: true, avant: b[1], tag: `−${b[2]} %` }); }
      if (cartesVues.length || cartesBaisses.length) setL({ vus: cartesVues, baisses: cartesBaisses });
    });
    return () => { fini = true; };
  }, []);
  if (!l) return null;
  const carte = (x: Carte) => (<a key={x.s} href={`/produit/${x.s}/`} className="product">
    <span className="shot"><img src={x.img} alt="" width={300} height={300} loading="lazy" decoding="async" />{x.tag && <span className={`tag ${x.stock ? "good" : "none"}`}>{x.tag}</span>}</span>
    <span className="line1"><Name name={x.nom} /><b>{eur(x.prix)}</b></span>
    {x.baisse ? <span className="delta down">▼ {eur(x.baisse)} depuis votre visite</span> : x.avant ? <span className="via">au lieu de {eur(x.avant)} d’habitude</span> : null}
  </a>);
  return (<section className="pv full" aria-labelledby="pv-t">
    <div className="pv-h"><h2 id="pv-t">Pour vous</h2><p>D’après les fiches consultées sur cet appareil. Rien ne nous est envoyé.</p>
      <button type="button" onClick={() => { oublier(); setL(null); }}>Ne plus retenir mes visites</button></div>
    {l.vus.length > 0 && <><h3>Vus récemment</h3><div className="row pv-row" tabIndex={0} role="group" aria-label="Vus récemment">{l.vus.map(carte)}</div></>}
    {l.baisses.length > 0 && <><h3>Baisses dans vos rayons</h3><div className="row pv-row" tabIndex={0} role="group" aria-label="Baisses dans vos rayons">{l.baisses.map(carte)}</div></>}
  </section>);
}
