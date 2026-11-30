"use client";
import { useEffect, useState } from "react";
import Select from "./Select";
// Tri et filtres d'un rayon. Sans JavaScript, la liste complète reste dans son ordre d'origine.
export default function Sort({ brands, id }: { brands: string[]; id: string }) {
  const [ready, setReady] = useState(false), [by, setBy] = useState(""), [brand, setBrand] = useState(""), [stock, setStock] = useState(false), [max, setMax] = useState(0), [n, setN] = useState(0), [top, setTop] = useState(0);
  useEffect(() => { setReady(true); const ps = [...document.querySelectorAll<HTMLElement>(`#${id} .product`)].map((e) => Number(e.dataset.p)); setTop(Math.ceil(Math.max(...ps) / 50) * 50); }, [id]);
  useEffect(() => { if (!ready) return; let k = 0;
    const els = [...document.querySelectorAll<HTMLElement>(`#${id} .product`)];
    els.forEach((e, i) => { const p = Number(e.dataset.p), ok = (!brand || e.dataset.b === brand) && (!stock || e.dataset.s === "1") && (!max || p <= max); e.hidden = !ok; if (ok) k++; e.style.order = by === "prix" ? String(Math.round(p)) : by === "cher" ? String(-Math.round(p)) : by === "baisse" ? String(Number(e.dataset.d)) : by ? String(i) : ""; });
    setN(k); }, [ready, by, brand, stock, max, id]);
  if (!ready) return null;
  const steps = top > 0 ? [0.1, 0.2, 0.35, 0.5, 0.75].map((x) => Math.round((top * x) / 50) * 50).filter((x, i, a) => x > 0 && a.indexOf(x) === i) : [];
  return (<div className="sort" role="group" aria-label="Trier et filtrer">
    <Select label="Trier" value={by} onChange={setBy} options={[{ v: "", l: "Conseillés" }, { v: "prix", l: "Prix croissant" }, { v: "cher", l: "Prix décroissant" }, { v: "baisse", l: "Plus fortes baisses" }]} />
    {brands.length > 1 && <Select label="Marque" value={brand} onChange={setBrand} options={[{ v: "", l: "Toutes" }, ...brands.map((b) => ({ v: b, l: b }))]} />}
    <Select label="Budget" value={String(max)} onChange={(v) => setMax(Number(v))} options={[{ v: "0", l: "Tous" }, ...steps.map((x) => ({ v: String(x), l: `Jusqu’à ${x.toLocaleString("fr-BE")} €` }))]} />
    <label className="chk"><input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} /><span>En stock</span></label>
    <p role="status">{n} produit{n > 1 ? "s" : ""}</p></div>);
}
