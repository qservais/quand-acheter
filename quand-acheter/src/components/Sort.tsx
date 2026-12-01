"use client";
import { useEffect, useRef, useState } from "react";
import Select, { type Opt } from "./Select";
const TRI: Opt[] = [{ v: "", l: "Conseillés" }, { v: "prix", l: "Prix croissant" }, { v: "cher", l: "Prix décroissant" }, { v: "baisse", l: "Plus fortes baisses" }];
// Choix unique en pastilles, dans le panneau du téléphone.
function Pick({ name, label, value, options, onChange }: { name: string; label: string; value: string; options: Opt[]; onChange: (v: string) => void }) {
  return <fieldset className="fp-g"><legend>{label}</legend><div>{options.map((o) => <label key={o.v}><input type="radio" name={name} value={o.v} checked={value === o.v} onChange={() => onChange(o.v)} /><span>{o.l}</span></label>)}</div></fieldset>;
}
// Tri et filtres d'un rayon. Sans JavaScript, la liste complète reste dans son ordre d'origine.
export default function Sort({ brands, id }: { brands: string[]; id: string }) {
  const [ready, setReady] = useState(false), [by, setBy] = useState(""), [brand, setBrand] = useState(""), [stock, setStock] = useState(false), [max, setMax] = useState(0), [n, setN] = useState(0), [top, setTop] = useState(0);
  useEffect(() => { setReady(true); const ps = [...document.querySelectorAll<HTMLElement>(`#${id} .product`)].map((e) => Number(e.dataset.p)); setTop(Math.ceil(Math.max(...ps) / 50) * 50); }, [id]);
  useEffect(() => { if (!ready) return; let k = 0;
    const els = [...document.querySelectorAll<HTMLElement>(`#${id} .product`)];
    els.forEach((e, i) => { const p = Number(e.dataset.p), ok = (!brand || e.dataset.b === brand) && (!stock || e.dataset.s === "1") && (!max || p <= max); e.hidden = !ok; if (ok) k++; e.style.order = by === "prix" ? String(Math.round(p)) : by === "cher" ? String(-Math.round(p)) : by === "baisse" ? String(Number(e.dataset.d)) : by ? String(i) : ""; });
    setN(k); }, [ready, by, brand, stock, max, id]);
  const pan = useRef<HTMLDivElement>(null);
  // Le panneau lui-même prend le focus à l'ouverture : pas d'anneau sur « Fermer ».
  useEffect(() => { pan.current?.setAttribute("autofocus", ""); }, [ready]);
  if (!ready) return null;
  const steps = top > 0 ? [0.1, 0.2, 0.35, 0.5, 0.75].map((x) => Math.round((top * x) / 50) * 50).filter((x, i, a) => x > 0 && a.indexOf(x) === i) : [];
  const marques: Opt[] = [{ v: "", l: "Toutes" }, ...brands.map((b) => ({ v: b, l: b }))], budgets: Opt[] = [{ v: "0", l: "Tous" }, ...steps.map((x) => ({ v: String(x), l: `Jusqu’à ${x.toLocaleString("fr-BE")} €` }))];
  const on = Number(!!by) + Number(!!brand) + Number(!!max) + Number(stock), clear = () => { setBy(""); setBrand(""); setMax(0); setStock(false); };
  const count = `${n} produit${n > 1 ? "s" : ""}`;
  return (<>
    <div className="sort" role="group" aria-label="Trier et filtrer">
      <Select label="Trier" value={by} onChange={setBy} options={TRI} />
      {brands.length > 1 && <Select label="Marque" value={brand} onChange={setBrand} options={marques} />}
      <Select label="Budget" value={String(max)} onChange={(v) => setMax(Number(v))} options={budgets} />
      <label className="chk"><input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} /><span>En stock</span></label>
      <p role="status">{count}</p></div>
    <div className="fb"><button type="button" popoverTarget="filtres" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.5" /><circle cx="8" cy="17" r="2.5" /></svg>Trier et filtrer{on > 0 && <b><span className="sr">, choix actifs : </span>{on}</b>}</button><span>{count}</span></div>
    <div id="filtres" popover="auto" role="dialog" aria-label="Trier et filtrer" className="fp" ref={pan} tabIndex={-1}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.hidePopover(); }}><div className="fp-p">
      <div className="fp-top"><b>Trier et filtrer</b><button type="button" className="fp-x" popoverTarget="filtres" popoverTargetAction="hide" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
      <div className="fp-in">
        <Pick name="f-tri" label="Trier" value={by} onChange={setBy} options={TRI} />
        <label className="fp-s"><span>En stock seulement</span><input type="checkbox" role="switch" checked={stock} onChange={(e) => setStock(e.target.checked)} /></label>
        <Pick name="f-budget" label="Budget" value={String(max)} onChange={(v) => setMax(Number(v))} options={budgets} />
        {brands.length > 1 && <Pick name="f-marque" label="Marque" value={brand} onChange={setBrand} options={marques} />}
      </div>
      <div className="fp-end"><button type="button" className="fp-c" onClick={clear} disabled={!on}>Effacer</button><button type="button" className="btn" popoverTarget="filtres" popoverTargetAction="hide" aria-live="polite">{n ? `Voir ${n > 1 ? "les " : ""}${count}` : "Aucun produit"}</button></div>
    </div></div></>);
}
