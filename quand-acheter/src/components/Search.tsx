"use client";
import { useMemo, useState } from "react";
import { query, score, search, words } from "@/lib/search";
import { ouvrir, tel } from "@/lib/ouvrir";
import { long, photo, type Compact } from "@/lib/index-recherche";
export type Item = { slug: string; name: string; price: string; cat: string; stock: boolean; img: string; via: string; p: number; b: string; d: number; g?: string; gb?: string };
export type Page = { href: string; label: string; keys: string };
export type Db = { items: Item[]; pages: Page[] };
// Une ligne par modèle : la première version rencontrée, avec le nombre de versions de la liste.
// Par défaut la version en stock la moins chère représente le modèle ; « premier » garde celle que le tri a placée en tête.
export function parModele(l: Item[], premier = false): (Item & { n: number })[] {
  const m = new Map<string, Item & { n: number }>(), c = (i: Item) => (i.stock ? 0 : 1e6) + i.p;
  for (const i of l) { const k = i.g ?? i.slug, x = m.get(k); if (!x) m.set(k, { ...i, n: 1 }); else if (!premier && c(i) < c(x)) m.set(k, { ...i, n: x.n + 1 }); else x.n++; }
  return [...m.values()];
}
const ouvrirIndex = (c: Compact): Db => ({ pages: c.pages, items: c.lignes.map(([name, s, p, r, st, i, via, b, d, g, gb]) => ({ name, slug: long(name, s), p, price: p.toLocaleString("fr-BE", { style: "currency", currency: "EUR" }), cat: c.rayons[r], stock: st === 1, img: photo(i), via, b: c.marques[b], d, g, gb })) });
let load: Promise<Db> | null = null;
export const index = () => (load ??= fetch("/api/recherche.json").then((r) => r.json() as Promise<Compact>).then(ouvrirIndex).catch((e) => { load = null; throw e; }));
const NONE: Db = { items: [], pages: [] };
export default function Search({ id = "q" }: { id?: string }) {
  const [q, setQ] = useState(""), [db, setDb] = useState<Db | null>(null), on = !!db, { items, pages } = db ?? NONE;
  const start = () => { if (db) return; index().then(setDb, () => {}); };
  // L'index n'est construit qu'au premier usage.
  const idx = useMemo(() => on ? { it: new Map(items.map((i) => [i.slug, words(`${i.name} ${i.cat}`)])), pg: new Map(pages.map((p) => [p.href, words(p.keys)])) } : null, [on, items, pages]);
  const link = /^(https?:\/\/|www\.)\S+\.\S+/i.test(q.trim()) && q.length < 601;
  const w = query(q), { list: tous, exact } = idx && w.length ? search(q, items, (i) => idx.it.get(i.slug)!, (i) => i.stock ? 3 : 0) : { list: [], exact: true }, list = parModele(tous);
  const pg = idx && w.length && exact ? pages.map((p) => ({ p, s: score(w, idx.pg.get(p.href)!, true), n: idx.pg.get(p.href)!.length })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.n - b.n).slice(0, 2).map((x) => x.p) : [];
  const pop = id === "dq", max = pop ? 14 : 8;
  return (<form className="search" role="search" aria-label={id === "q" ? "Accueil" : "Raccourcis"} action="/produits/">
    <label htmlFor={id}>Quel produit voulez-vous acheter ?</label>
    <input id={id} name="q" type="search" enterKeyHint="search" autoCorrect="off" spellCheck={false} value={q} onMouseDown={(e) => { if (!pop && tel() && "showPopover" in e.currentTarget) e.preventDefault(); }} onClick={(e) => { if (!pop && tel() && !ouvrir()) e.currentTarget.focus(); }} onPointerEnter={start} onTouchStart={start} onFocus={start} onChange={(e) => { start(); setQ(e.target.value); }} placeholder={pop ? "Rechercher un produit" : "Quel produit voulez-vous acheter ?"} autoComplete="off" />
    {link && <ul role="list"><li className="pg"><a href={`/ajouter/?u=${encodeURIComponent(q.trim())}`}><span>Analyser ce lien</span></a></li></ul>}
    {pop && q && <button type="button" className="s-c" aria-label="Effacer la recherche" onClick={(e) => { setQ(""); (e.currentTarget.form?.elements.namedItem("q") as HTMLInputElement)?.focus(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>}
    {/* Index pas encore arrivé : des lignes grisées à la place du vide, le temps du chargement. */}
    {!link && w.length > 0 && !idx && <ul role="list" className="s-sk" aria-busy="true"><li className="sr" role="status">Recherche en cours…</li>{[0, 1, 2, 3].slice(0, pop ? 4 : 3).map((k) => <li key={k} aria-hidden="true"><span>{pop && <i className="sk sk-img" />}<i className="sk sk-t" /><i className="sk sk-p" /></span></li>)}</ul>}
    {!link && w.length > 0 && idx && <ul role="list" onTouchMove={() => { if (pop) (document.activeElement as HTMLElement)?.blur(); }}>{pg.map((p) => <li key={p.href} className="pg"><a href={p.href}><span>{p.label}</span></a></li>)}
      {!exact && list.length > 0 && <li className="empty">Pas de résultat exact. Les plus proches :</li>}
      {list.slice(0, max - pg.length).map((i) => <li key={i.slug}><a href={`/produit/${i.slug}/`}>{pop && <i className="s-i">{i.img && <img src={i.img} alt="" width={48} height={48} loading="lazy" />}</i>}<span>{i.n > 1 ? i.gb : i.name}{i.n > 1 && <small> {i.n} versions</small>}</span><b>{i.stock ? i.price : "Indisponible"}</b></a></li>)}
      {list.length > max - pg.length && <li className="pg"><a href={`/produits/?q=${encodeURIComponent(q.trim())}`}><span>Voir les {list.length} résultats</span></a></li>}
      {!list.length && !pg.length && <li className="empty">Aucun produit suivi ne correspond.</li>}{!list.length && !pg.length && <li className="pg"><a href="/ajouter/"><span>Faire suivre un produit</span></a></li>}</ul>}
  </form>);
}
