"use client";
import { useEffect, useState } from "react";
import { oublier } from "@/lib/vus";
import { suggestions, type Suggestions, type Carte } from "@/lib/suggestions";
import Name from "./Name";
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
// Accueil, visiteur qui revient : ses fiches récentes (avec la baisse depuis sa visite) et les baisses de ses rayons.
// L'historique reste dans le navigateur ; on ne télécharge que les petits fichiers des rayons concernés.
export default function PourVous() {
  const [l, setL] = useState<Suggestions | null>(null);
  useEffect(() => { let fini = false; suggestions().then((x) => { if (!fini) setL(x); }); return () => { fini = true; }; }, []);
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
