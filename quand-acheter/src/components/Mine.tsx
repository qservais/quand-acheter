"use client";
import { useEffect, useState } from "react";
import { basculer, ecouter, lire, type Suivi } from "@/lib/suivi";
import { index, type Item } from "./Search";
import { split } from "@/lib/title";
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
export default function Mine() {
  const [l, setL] = useState<Suivi[] | null>(null), [db, setDb] = useState<Map<string, Item> | null>(null);
  useEffect(() => { const f = () => setL(lire()); f(); index().then((d) => setDb(new Map(d.items.map((i) => [i.slug, i]))), () => setDb(new Map())); return ecouter(f); }, []);
  if (!l) return <p className="lead">La liste a besoin de JavaScript.</p>;
  if (!l.length) return <><p className="lead">Aucun produit suivi.</p><p className="all"><a className="btn" href="/produits/">Choisir un produit</a></p></>;
  if (!db) return <p className="lead" role="status">Lecture des prix</p>;
  return <ul className="mine" role="list">{l.map((x) => { const i = db.get(x.s); if (!i) return <li key={x.s}><span className="mi-n"><b>Ce produit n’est plus suivi</b></span><button type="button" className="mi-x" onClick={() => basculer(x.s, x.p)} aria-label="Retirer ce produit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></li>;
    const s = split(i.name), g = Math.round((i.p - x.p) * 100) / 100, d = new Date(x.d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });
    return <li key={x.s}><a href={`/produit/${x.s}/`}><span className="mi-i">{i.img && <img src={i.img} alt="" width={96} height={96} loading="lazy" />}</span><span className="mi-n"><b>{s.base}</b>{s.specs.length > 0 && <small>{s.specs.join(", ")}</small>}</span><span className="mi-p"><strong>{i.stock ? i.price : "Indisponible"}</strong>{i.stock && <em className={g < 0 ? "down" : g > 0 ? "up" : ""}>{g < 0 ? `▼ ${eur(-g)}` : g > 0 ? `▲ ${eur(g)}` : "Même prix"} depuis le {d}</em>}</span></a>
      <button type="button" className="mi-x" onClick={() => basculer(x.s, x.p)} aria-label={`Ne plus suivre ${i.name}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></li>; })}</ul>;
}
