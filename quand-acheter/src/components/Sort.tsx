"use client";
import { useEffect, useState } from "react";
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
    <label><span>Trier</span><select value={by} onChange={(e) => setBy(e.target.value)}><option value="">Conseillés</option><option value="prix">Prix croissant</option><option value="cher">Prix décroissant</option><option value="baisse">Plus fortes baisses</option></select></label>
    {brands.length > 1 && <label><span>Marque</span><select value={brand} onChange={(e) => setBrand(e.target.value)}><option value="">Toutes</option>{brands.map((b) => <option key={b}>{b}</option>)}</select></label>}
    <label><span>Budget</span><select value={max} onChange={(e) => setMax(Number(e.target.value))}><option value={0}>Tous</option>{steps.map((x) => <option key={x} value={x}>{`Jusqu’à ${x.toLocaleString("fr-BE")} €`}</option>)}</select></label>
    <label className="chk"><input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} /><span>En stock</span></label>
    <p role="status">{n} produit{n > 1 ? "s" : ""}</p></div>);
}
