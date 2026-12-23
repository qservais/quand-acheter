"use client";
import { useEffect, useRef, useState } from "react";
import Select, { type Opt } from "./Select";
import type { Item } from "./Search";
import { modale } from "@/lib/feuille-modale";
// Filtres des résultats de recherche : colonne à gauche sur ordinateur, panneau sur téléphone.
export type F = { tri: string; stock: boolean; baisse: boolean; min: number; max: number; marques: string[] };
export const VIDE: F = { tri: "", stock: false, baisse: false, min: 0, max: 0, marques: [] };
export const TRI: Opt[] = [{ v: "", l: "Pertinence" }, { v: "prix", l: "Prix croissant" }, { v: "cher", l: "Prix décroissant" }, { v: "baisse", l: "Plus fortes baisses" }];
const key = (b: string) => b.toLowerCase(), nb = (x: number) => x.toLocaleString("fr-BE");
const mod = (i: Item) => i.g ?? i.slug; // on compte les modèles, pas leurs versions
export const actifs = (f: F) => Number(f.stock) + Number(f.baisse) + Number(f.min > 0 || f.max > 0) + f.marques.length;
// Garde un produit ; « sauf » ignore un filtre, pour compter ce qu'il donnerait.
export const garde = (f: F, i: Item, sauf = "") => (sauf === "stock" || !f.stock || i.stock) && (sauf === "baisse" || !f.baisse || i.d <= -30) && (sauf === "prix" || ((!f.min || i.p >= f.min) && (!f.max || i.p <= f.max))) && (sauf === "marque" || !f.marques.length || f.marques.includes(key(i.b)));
export const range = (f: F, l: Item[]) => (f.tri === "prix" ? l.toSorted((a, b) => a.p - b.p) : f.tri === "cher" ? l.toSorted((a, b) => b.p - a.p) : f.tri === "baisse" ? l.toSorted((a, b) => a.d - b.d) : l);
export const lire = (sp: URLSearchParams): F => ({ tri: TRI.some((t) => t.v === sp.get("tri")) ? sp.get("tri")! : "", stock: sp.get("stock") === "1", baisse: sp.get("baisse") === "1", min: Number(sp.get("min")) || 0, max: Number(sp.get("max")) || 0, marques: (sp.get("marque") ?? "").split(",").filter(Boolean) });
export function ecrire(sp: URLSearchParams, f: F) { for (const [k, v] of [["tri", f.tri], ["stock", f.stock ? "1" : ""], ["baisse", f.baisse ? "1" : ""], ["min", f.min ? String(f.min) : ""], ["max", f.max ? String(f.max) : ""], ["marque", f.marques.join(",")]]) if (v) sp.set(k, v); else sp.delete(k); }
// Paliers ronds qui partagent la liste en parts proches.
function paliers(l: Item[]): [number, number][] {
  const p = l.map((i) => i.p).sort((a, b) => a - b); if (p.length < 6) return [];
  const rond = (x: number) => { const e = 10 ** Math.floor(Math.log10(x)); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 10].map((k) => k * e).reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); };
  const c = [...new Set([0.25, 0.5, 0.75].map((q) => rond(p[Math.floor(p.length * q)])))].filter((x) => x > p[0] && x < p.at(-1)!);
  return c.length ? [0, ...c].map((x, i): [number, number] => [x, c[i] ?? 0]) : [];
}
function Corps({ all, f, set }: { all: Item[]; f: F; set: (f: F) => void }) {
  const [tout, setTout] = useState(false), n = (sauf: string, t: (i: Item) => boolean) => new Set(all.filter((i) => garde(f, i, sauf) && t(i)).map(mod)).size;
  const m = new Map<string, { l: string; n: number }>(), vu = new Set<string>(); for (const i of all) if (i.b) { const o = m.get(key(i.b)) ?? { l: i.b, n: 0 }; if (garde(f, i, "marque") && !vu.has(mod(i))) { vu.add(mod(i)); o.n++; } m.set(key(i.b), o); }
  const b = [...m].sort((x, y) => y[1].n - x[1].n || x[1].l.localeCompare(y[1].l, "fr")), vus = tout ? b : b.filter(([id], i) => i < 8 || f.marques.includes(id));
  const ps = paliers(all), v = all.map((i) => i.p), lo = Math.floor(Math.min(...v)), hi = Math.ceil(Math.max(...v));
  const champ = (c: "min" | "max", l: string, ph: number) => <label><span>{l}</span><input type="text" inputMode="numeric" autoComplete="off" value={f[c] || ""} placeholder={nb(ph)} onChange={(e) => set({ ...f, [c]: Number(e.target.value.replace(/\D/g, "").slice(0, 6)) })} /><i aria-hidden="true">€</i></label>;
  return (<>
    <fieldset className="fa-g"><legend>Disponibilité</legend>
      <label className="fa-c"><input type="checkbox" checked={f.stock} onChange={(e) => set({ ...f, stock: e.target.checked })} /><span>En stock</span><small>{n("stock", (i) => i.stock)}</small></label>
      <label className="fa-c"><input type="checkbox" checked={f.baisse} onChange={(e) => set({ ...f, baisse: e.target.checked })} /><span>Sous son plus haut prix</span><small>{n("baisse", (i) => i.d <= -30)}</small></label></fieldset>
    <fieldset className="fa-g"><legend>Prix</legend><div className="fa-p">{champ("min", "De", lo)}{champ("max", "À", hi)}</div>
      {ps.map(([x, y]) => { const on = f.min === x && f.max === y, t = !x ? `Moins de ${nb(y)} €` : !y ? `${nb(x)} € et plus` : `${nb(x)} à ${nb(y)} €`; return <label key={x} className="fa-c rd"><input type="checkbox" checked={on} onChange={() => set({ ...f, min: on ? 0 : x, max: on ? 0 : y })} /><span>{t}</span><small>{n("prix", (i) => i.p >= x && (!y || i.p <= y))}</small></label>; })}</fieldset>
    {b.length > 1 && <fieldset className="fa-g"><legend>Marque</legend>{vus.map(([id, o]) => { const on = f.marques.includes(id); return <label key={id} className={`fa-c${o.n || on ? "" : " nul"}`}><input type="checkbox" checked={on} onChange={() => set({ ...f, marques: on ? f.marques.filter((z) => z !== id) : [...f.marques, id] })} /><span>{o.l}</span><small>{o.n}</small></label>; })}
      {b.length > vus.length || tout ? b.length > 8 && <button type="button" className="fa-m" aria-expanded={tout} onClick={() => setTout(!tout)}>{tout ? "Voir moins" : `Voir les ${b.length} marques`}</button> : null}</fieldset>}</>);
}
export default function Facets({ all, n, f, set, children }: { all: Item[]; n: number; f: F; set: (f: F) => void; children: React.ReactNode }) {
  const pan = useRef<HTMLDivElement>(null), on = actifs(f), clear = () => set({ ...VIDE, tri: f.tri }), count = `${n} produit${n > 1 ? "s" : ""}`;
  useEffect(() => { const p = pan.current; if (!p) return; p.setAttribute("autofocus", ""); return modale(p); }, []);
  const nom = new Map(all.map((i) => [key(i.b), i.b])), puces: [string, F][] = [...(f.stock ? [["En stock", { ...f, stock: false }] as [string, F]] : []), ...(f.baisse ? [["Sous son plus haut prix", { ...f, baisse: false }] as [string, F]] : []), ...(f.min || f.max ? [[!f.min ? `Moins de ${nb(f.max)} €` : !f.max ? `${nb(f.min)} € et plus` : `${nb(f.min)} à ${nb(f.max)} €`, { ...f, min: 0, max: 0 }] as [string, F]] : []), ...f.marques.map((m): [string, F] => [nom.get(m) ?? m, { ...f, marques: f.marques.filter((z) => z !== m) }])];
  return (<>
    <div className="fb"><button type="button" popoverTarget="filtres" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.5" /><circle cx="8" cy="17" r="2.5" /></svg>Trier et filtrer{on > 0 && <b><span className="sr">, choix actifs : </span>{on}</b>}</button><span>{count}</span></div>
    <div className="fa">
      <aside className="fa-a" aria-label="Filtres"><div className="fa-t"><b>Filtres</b><button type="button" className="fa-m" onClick={clear} disabled={!on}>Tout effacer</button></div><Corps all={all} f={f} set={set} /></aside>
      <div className="fa-r"><div className="fa-h"><p><b>{count}</b></p>{puces.length > 0 && <div className="fa-x" role="group" aria-label="Filtres actifs">{puces.map(([l, g]) => <button key={l} type="button" onClick={() => set(g)}><span className="sr">Retirer le filtre </span>{l}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg></button>)}</div>}
        <div className="fa-s"><Select label="Trier" value={f.tri} onChange={(tri) => set({ ...f, tri })} options={TRI} /></div></div>
        {n ? children : <div className="fa-0"><p>Aucun produit avec ces filtres.</p><button type="button" className="btn" onClick={clear}>Effacer les filtres</button></div>}</div></div>
    <div id="filtres" popover="auto" role="dialog" aria-label="Trier et filtrer" className="fp" ref={pan} tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.hidePopover(); }}><div className="fp-p">
      <div className="fp-top"><b>Trier et filtrer</b><button type="button" className="fp-x" popoverTarget="filtres" popoverTargetAction="hide" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
      <div className="fp-in"><fieldset className="fp-g"><legend>Trier</legend><div>{TRI.map((o) => <label key={o.v}><input type="radio" name="r-tri" value={o.v} checked={f.tri === o.v} onChange={() => set({ ...f, tri: o.v })} /><span>{o.l}</span></label>)}</div></fieldset><Corps all={all} f={f} set={set} /></div>
      <div className="fp-end"><button type="button" className="fp-c" onClick={() => set(VIDE)} disabled={!on && !f.tri}>Effacer</button><button type="button" className="btn" popoverTarget="filtres" popoverTargetAction="hide" aria-live="polite">{n ? `Voir ${n > 1 ? "les " : ""}${count}` : "Aucun produit"}</button></div>
    </div></div></>);
}
