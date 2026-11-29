"use client";
import { useEffect, useState } from "react";
import { read, save, type Watch } from "@/lib/watch";
type Item = { slug: string; price: number; stock: boolean };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
export default function WatchList() {
  const [w, setW] = useState<Watch[] | null>(null), [p, setP] = useState<Record<string, Item>>({}), [err, setErr] = useState(false);
  useEffect(() => { setW(read()); fetch("/api/products.json").then((r) => r.json()).then((d: { items: Item[] }) => setP(Object.fromEntries(d.items.map((i) => [i.slug, i])))).catch(() => setErr(true)); }, []);
  if (w === null) return null;
  if (!w.length) return <p>Aucun prix suivi. <a href="/produits/">Choisir un produit</a></p>;
  return (<>{err && <p role="alert">Les prix n’ont pas pu être chargés. Rechargez la page.</p>}<ul className="offers">{w.map((x) => { const i = p[x.slug], hit = i && i.price <= x.target; return (<li key={x.slug} className={hit ? "hit" : ""}>
    <span><a href={`/produit/${x.slug}/`}>{x.name}</a><small>{hit ? `Prix cible atteint (${eur(x.target)})` : `Cible : ${eur(x.target)}`}{i && !i.stock ? " · indisponible" : ""}</small></span><b>{i ? eur(i.price) : Object.keys(p).length ? "Plus suivi" : "…"}</b>
    <button type="button" onClick={() => { const n = w.filter((y) => y.slug !== x.slug); save(n); setW(n); }}>Retirer</button></li>); })}</ul></>);
}
