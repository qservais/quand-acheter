"use client";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { query, score, search, words } from "@/lib/search";
import type { Souvent } from "@/lib/souvent";
import { ouvrir, tel } from "@/lib/ouvrir";
import { long, photo, type Compact } from "@/lib/index-recherche";
import { fine } from "@/lib/typo";
import { typeDe } from "../../config/types-produit.mjs";
export type Item = { slug: string; name: string; price: string; cat: string; type: string; c: string; stock: boolean; sur?: boolean; img: string; via: string; p: number; b: string; d: number; g?: string; gb?: string };
export type Page = { href: string; label: string; keys: string };
export type Db = { items: Item[]; pages: Page[] };
// Une ligne par modèle : la première version rencontrée, avec le nombre de versions de la liste.
// Par défaut la version en stock la moins chère représente le modèle ; « premier » garde celle que le tri a placée en tête.
export function parModele(l: Item[], premier = false): (Item & { n: number })[] {
  const m = new Map<string, Item & { n: number }>(), c = (i: Item) => (i.stock ? 0 : 1e6) + (i.sur ? 0 : 5e5) + i.p; // « dès » d'un modèle : une offre suivie (lib/prix-fiable) passe avant une annonce isolée moins chère, comme sur sa page
  for (const i of l) { const k = i.g ?? i.slug, x = m.get(k); if (!x) m.set(k, { ...i, n: 1 }); else if (!premier && c(i) < c(x)) m.set(k, { ...i, n: x.n + 1 }); else x.n++; }
  return [...m.values()];
}
// Résultats de la recherche : deux fiches au même nom affiché (le même produit suivi chez deux magasins, sans groupe de versions) ne se distinguaient
// que par leur prix. Une seule ligne par nom, à la place de la première : celle en stock la moins chère.
export function sansDoublons<T extends Item & { n: number }>(l: T[]): T[] {
  const m = new Map<string, T>(), c = (i: T) => (i.stock ? 0 : 1e6) + (i.sur ? 0 : 5e5) + i.p;
  for (const i of l) { const k = (i.n > 1 ? i.gb ?? i.name : i.name).toLowerCase(), x = m.get(k); if (!x || c(i) < c(x)) m.set(k, i); }
  return [...m.values()];
}
// Un seul formateur pour toutes les lignes : toLocaleString en recrée un par prix (près d'une demi-seconde pour l'index entier).
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" });
const ouvrirIndex = (c: Compact): Db => ({ pages: c.pages, items: c.lignes.map(([name, s, p, r, st, i, via, b, d, g, gb]) => ({ name, slug: long(name, s), p, price: EUR.format(p), cat: c.rayons[r], type: typeDe(gb ?? name, c.slugs[r]), c: c.slugs[r], stock: st >= 1, sur: st === 2, img: photo(i), via, b: c.marques[b], d, g, gb })) });
let load: Promise<Db> | null = null;
export const index = () => (load ??= fetch("/api/recherche.json").then((r) => r.json() as Promise<Compact>).then(ouvrirIndex).catch((e) => { load = null; throw e; }));
const NONE: Db = { items: [], pages: [] };
// Recherches récentes (ce navigateur seulement) : les 5 dernières pages ouvertes depuis la recherche.
type Recent = { h: string; l: string };
const CLE = "qa-recents";
const lire = (): Recent[] => { try { return JSON.parse(localStorage.getItem(CLE) ?? "[]").slice(0, 5); } catch { return []; } };
const noter = (h: string, l: string) => { try { localStorage.setItem(CLE, JSON.stringify([{ h, l }, ...lire().filter((r) => r.h !== h)].slice(0, 5))); } catch { /* stockage refusé */ } };
// Modèles les plus cherchés (ordre de l'usage réel, pilote/usage-lecture.mjs).
// Flèches haut et bas : passer du champ aux résultats et entre eux ; Échap : vider, puis quitter.
function clavier(e: KeyboardEvent<HTMLFormElement>, q: string, vider: () => void) {
  const f = e.currentTarget, champ = f.elements.namedItem("q") as HTMLInputElement, ls = [...f.querySelectorAll<HTMLAnchorElement>(".s-v a, ul a")], i = ls.indexOf(document.activeElement as HTMLAnchorElement);
  if (e.key === "ArrowDown" && ls.length) { e.preventDefault(); ls[(i + 1) % ls.length].focus(); }
  else if (e.key === "ArrowUp" && ls.length) { e.preventDefault(); (i <= 0 ? champ : ls[i - 1]).focus(); }
  else if (e.key === "Escape" && f.id === "f-hq") { e.preventDefault(); if (q) { vider(); champ.focus(); } else (document.activeElement as HTMLElement)?.blur(); }
}
export default function Search({ id = "q", souvent = [] }: { id?: string; souvent?: Souvent }) {
  const [q, setQ] = useState(""), [db, setDb] = useState<Db | null>(null), [rec, setRec] = useState<Recent[]>([]), [panne, setPanne] = useState(false), on = !!db, { items, pages } = db ?? NONE;
  const start = () => { if (db) return; index().then((x) => { setPanne(false); setDb(x); }, () => setPanne(true)); };
  // Souris : l'index (plus d'1 Mo) ne part que si le pointeur reste un instant sur le champ, pas au simple passage.
  const survol = useRef<ReturnType<typeof setTimeout>>(undefined), attendre = () => { if (db) return; clearTimeout(survol.current); survol.current = setTimeout(start, 150); }, quitter = () => clearTimeout(survol.current);
  useEffect(() => () => clearTimeout(survol.current), []);
  const tete = id === "hq", garde = (e: MouseEvent) => { if (tete) e.preventDefault(); }, va = (h: string, l: string) => () => noter(h, l);
  // L'index n'est construit qu'au premier usage.
  const idx = useMemo(() => on ? { it: new Map(items.map((i) => [i.slug, words(`${i.name} ${i.cat}`)])), pg: new Map(pages.map((p) => [p.href, words(p.keys)])) } : null, [on, items, pages]);
  const link = /^(https?:\/\/|www\.)\S+\.\S+/i.test(q.trim()) && q.length < 601;
  const w = query(q), { list: tous, exact } = idx && w.length ? search(q, items, (i) => idx.it.get(i.slug)!, (i) => i.stock ? 3 : 0) : { list: [], exact: true }, modeles = parModele(tous),
    // Le modèle demandé, toutes versions confondues (« Apple iPhone 17, 11 versions »), passe devant ses versions seules.
    vise = (i: Item & { n: number }) => i.n > 1 && i.gb && w.every((x) => words(i.gb!).includes(x)) && words(i.gb).length <= w.length + 1 ? 0 : 1, list = sansDoublons([...modeles].sort((a, b) => vise(a) - vise(b)));
  const pg = idx && w.length && exact ? pages.map((p) => ({ p, s: score(w, idx.pg.get(p.href)!, true), n: idx.pg.get(p.href)!.length })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.n - b.n).slice(0, 2).map((x) => x.p) : [];
  const pop = id === "dq", vignettes = pop || tete, max = pop ? 14 : 8;
  // En-tête : « / » ou Ctrl/Cmd + K place le curseur dans la recherche, depuis n'importe où sur la page.
  useEffect(() => { if (!tete) return; const k = (e: globalThis.KeyboardEvent) => { const t = e.target as HTMLElement, champ = document.getElementById(id) as HTMLInputElement | null;
    if (!champ || !champ.offsetParent) return; if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !t.closest("input,textarea,select,[contenteditable]"))) { e.preventDefault(); champ.focus(); champ.select(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [tete, id]);
  return (<form id={`f-${id}`} className="search" role="search" aria-label={id === "q" ? "Accueil" : tete ? "En-tête" : "Raccourcis"} action="/produits/" onKeyDown={(e) => clavier(e, q, () => setQ(""))} onSubmit={() => { if (q.trim()) noter(`/produits/?q=${encodeURIComponent(q.trim())}`, q.trim()); }}>
    <label htmlFor={id}>{fine("Quel produit voulez-vous acheter ?")}</label>
    <input id={id} name="q" type="search" enterKeyHint="search" autoCorrect="off" spellCheck={false} value={q} onMouseDown={(e) => { if (!pop && tel() && "showPopover" in e.currentTarget) e.preventDefault(); }} onClick={(e) => { if (!pop && tel() && !ouvrir()) e.currentTarget.focus(); }} onPointerEnter={attendre} onPointerLeave={quitter} onTouchStart={start} onFocus={() => { start(); setRec(lire()); }} onChange={(e) => { start(); setQ(e.target.value); }} placeholder={pop ? "Rechercher un produit" : tete ? "Rechercher un produit, une marque…" : "Quel produit voulez-vous acheter ?"} autoComplete="off" />
    {/* Suggestions annoncées aux lecteurs d'écran (WCAG 4.1.3) : la liste apparaît sous le champ sans que le focus bouge. Région présente dès le départ, vide sans recherche. */}
    <p className="sr" role="status">{!link && w.length > 0 && idx ? (list.length + pg.length > 0 ? `Résultats : ${list.length + pg.length}. Flèche bas pour les parcourir.` : "Aucun produit suivi ne correspond.") : panne && w.length > 0 ? "La recherche ne répond pas." : ""}</p>
    {link && <ul role="list"><li className="pg"><a href={`/ajouter/?u=${encodeURIComponent(q.trim())}`}><span>Analyser ce lien</span></a></li></ul>}
    {pop && q && <button type="button" className="s-c" aria-label="Effacer la recherche" onClick={(e) => { setQ(""); (e.currentTarget.form?.elements.namedItem("q") as HTMLInputElement)?.focus(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>}
    {!q && (tete || (pop && rec.length > 0)) && <div className="s-v" onMouseDown={garde}>
      {rec.length > 0 && <div className="s-r"><b>Récentes</b><button type="button" onClick={() => { try { localStorage.removeItem(CLE); } catch { /* rien */ } setRec([]); }}>Effacer</button><ul role="list">{rec.map((r) => <li key={r.h}><a href={r.h}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v5l3 2M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9z" /></svg><span>{r.l}</span></a></li>)}</ul></div>}
      {tete && <div className="s-p"><b>Souvent cherchés</b><div className="chips">{souvent.length > 0 && souvent.map(([s, l]) => <a key={s} href={`/quand-acheter/${s}/`} onClick={va(`/quand-acheter/${s}/`, l)}>{l}</a>)}</div></div>}
    </div>}
    {/* Index pas encore arrivé : des lignes grisées à la place du vide, le temps du chargement. */}
    {!link && w.length > 0 && !idx && panne && <ul role="list" onMouseDown={garde}><li className="empty">La recherche ne répond pas.</li><li className="pg"><button type="button" onClick={() => { setPanne(false); start(); }}>Réessayer</button></li></ul>}
    {!link && w.length > 0 && !idx && !panne && <ul role="list" className="s-sk" aria-busy="true"><li className="sr" role="status">Recherche en cours…</li>{[0, 1, 2, 3].slice(0, pop ? 4 : 3).map((k) => <li key={k} aria-hidden="true"><span>{vignettes && <i className="sk sk-img" />}<i className="sk sk-t" /><i className="sk sk-p" /></span></li>)}</ul>}
    {!link && w.length > 0 && idx && <ul role="list" onMouseDown={garde} onTouchMove={() => { if (pop) (document.activeElement as HTMLElement)?.blur(); }}>{pg.length > 0 && <li className="s-g">Conseils</li>}{pg.map((p) => <li key={p.href} className="pg"><a href={p.href}><span>{p.label}</span></a></li>)}
      {!exact && list.length > 0 && <li className="empty">Pas de résultat exact. Les plus proches :</li>}
      {exact && list.length > 0 && <li className="s-g">Modèles et prix</li>}
      {list.slice(0, max - pg.length).map((i) => <li key={i.slug}><a href={`/produit/${i.slug}/`} onClick={va(`/produit/${i.slug}/`, i.n > 1 ? i.gb ?? i.name : i.name)}>{vignettes && <i className="s-i">{i.img && <img src={i.img} alt="" width={48} height={48} loading="lazy" />}</i>}<span>{i.type && `${i.type} `}{i.n > 1 ? i.gb : i.name}{i.n > 1 && <small> {i.n} versions</small>}</span><b className={i.stock ? undefined : "s-no"}>{i.stock ? <>{i.n > 1 && <small>dès </small>}{i.price}{i.via && <small className="s-ch">{i.via}</small>}</> : "Indisponible"}</b></a></li>)}
      {list.length > max - pg.length && <li className="pg"><a href={`/produits/?q=${encodeURIComponent(q.trim())}`}><span>Voir les {modeles.length} produits</span></a></li>}
      {!list.length && !pg.length && <li className="empty">Aucun produit suivi ne correspond.</li>}{!list.length && !pg.length && <li className="pg"><a href="/ajouter/"><span>Faire suivre un produit</span></a></li>}</ul>}
  </form>);
}
