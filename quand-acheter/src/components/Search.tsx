"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { query } from "@/lib/search";
import type { Souvent } from "@/lib/souvent";
import { ouvrir, tel } from "@/lib/ouvrir";
import type { Codes, Compact } from "@/lib/index-recherche";
import { chercher, ouvrirCodes, ouvrirIndex, preparer, type Db, type Repertoire } from "@/lib/resultats";
import { fine } from "@/lib/typo";
export { parModele, type Db, type Item, type Page } from "@/lib/resultats";
let load: Promise<Db> | null = null;
export const index = () => (load ??= fetch("/api/recherche.json").then((r) => r.json() as Promise<Compact>).then(ouvrirIndex).catch((e) => { load = null; throw e; }));
// Codes-barres et références : demandés seulement quand la recherche ressemble à un code. Sans eux, la recherche par nom marche toujours.
let cods: Promise<Repertoire | null> | null = null;
const codes = () => (cods ??= Promise.all([index(), fetch("/api/codes.json").then((r) => r.json() as Promise<Codes>)]).then(([db, c]) => ouvrirCodes(c, db)).catch(() => { cods = null; return null; }));
// Répertoire (undefined : pas encore là ; null : indisponible) et de quoi le demander.
export function useCodes(): [Repertoire | null | undefined, () => void] {
  const [r, setR] = useState<Repertoire | null | undefined>(undefined);
  return [r, useCallback(() => { codes().then(setR); }, [])];
}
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
  const [q, setQ] = useState(""), [db, setDb] = useState<Db | null>(null), [rec, setRec] = useState<Recent[]>([]), [panne, setPanne] = useState(false), [repertoire, demander] = useCodes();
  const start = () => { if (db) return; index().then((x) => { setPanne(false); setDb(x); }, () => setPanne(true)); };
  // Souris : l'index (plus d'1 Mo) ne part que si le pointeur reste un instant sur le champ, pas au simple passage.
  const survol = useRef<ReturnType<typeof setTimeout>>(undefined), attendre = () => { if (db) return; clearTimeout(survol.current); survol.current = setTimeout(start, 150); }, quitter = () => clearTimeout(survol.current);
  useEffect(() => () => clearTimeout(survol.current), []);
  const tete = id === "hq", garde = (e: MouseEvent) => { if (tete) e.preventDefault(); }, va = (h: string, l: string) => () => noter(h, l);
  // L'index n'est construit qu'au premier usage. Une seule recherche par demande, pas à chaque rendu.
  const idx = useMemo(() => db ? preparer(db) : null, [db]);
  const link = /^(https?:\/\/|www\.)\S+\.\S+/i.test(q.trim()) && q.length < 601;
  const w = query(q), r = useMemo(() => db && idx && !link ? chercher(q, db, idx, repertoire ?? null) : null, [q, db, idx, repertoire, link]);
  const attend = !!r?.attendCodes && repertoire === undefined; useEffect(() => { if (attend) demander(); }, [attend, demander]);
  const list = r?.list ?? [], exact = r?.exact ?? true, pg = (r?.pages ?? []).slice(0, 2), attente = !idx || attend && !list.length;
  const pop = id === "dq", vignettes = pop || tete, max = pop ? 14 : 8;
  // En-tête : « / » ou Ctrl/Cmd + K place le curseur dans la recherche, depuis n'importe où sur la page.
  useEffect(() => { if (!tete) return; const k = (e: globalThis.KeyboardEvent) => { const t = e.target as HTMLElement, champ = document.getElementById(id) as HTMLInputElement | null;
    if (!champ || !champ.offsetParent) return; if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !t.closest("input,textarea,select,[contenteditable]"))) { e.preventDefault(); champ.focus(); champ.select(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [tete, id]);
  return (<form id={`f-${id}`} className="search" role="search" aria-label={id === "q" ? "Accueil" : tete ? "En-tête" : "Raccourcis"} action="/produits/" onKeyDown={(e) => clavier(e, q, () => setQ(""))} onSubmit={() => { if (q.trim()) noter(`/produits/?q=${encodeURIComponent(q.trim())}`, q.trim()); }}>
    <label htmlFor={id}>{fine("Quel produit voulez-vous acheter ?")}</label>
    <input id={id} name="q" type="search" enterKeyHint="search" autoCorrect="off" spellCheck={false} value={q} onMouseDown={(e) => { if (!pop && tel() && "showPopover" in e.currentTarget) e.preventDefault(); }} onClick={(e) => { if (!pop && tel() && !ouvrir()) e.currentTarget.focus(); }} onPointerEnter={attendre} onPointerLeave={quitter} onTouchStart={start} onFocus={() => { start(); setRec(lire()); }} onChange={(e) => { start(); setQ(e.target.value); }} placeholder={pop ? "Rechercher un produit" : tete ? "Rechercher un produit, une marque…" : "Quel produit voulez-vous acheter ?"} autoComplete="off" />
    {/* Suggestions annoncées aux lecteurs d'écran (WCAG 4.1.3) : la liste apparaît sous le champ sans que le focus bouge. Région présente dès le départ, vide sans recherche. */}
    <p className="sr" role="status">{!link && w.length > 0 && !attente ? (list.length + pg.length > 0 ? `Résultats : ${list.length + pg.length}. Flèche bas pour les parcourir.` : "Aucun produit suivi ne correspond.") : panne && w.length > 0 ? "La recherche ne répond pas." : ""}</p>
    {link && <ul role="list"><li className="pg"><a href={`/ajouter/?u=${encodeURIComponent(q.trim())}`}><span>Analyser ce lien</span></a></li></ul>}
    {pop && q && <button type="button" className="s-c" aria-label="Effacer la recherche" onClick={(e) => { setQ(""); (e.currentTarget.form?.elements.namedItem("q") as HTMLInputElement)?.focus(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>}
    {!q && (tete || (pop && rec.length > 0)) && <div className="s-v" onMouseDown={garde}>
      {rec.length > 0 && <div className="s-r"><b>Récentes</b><button type="button" onClick={() => { try { localStorage.removeItem(CLE); } catch { /* rien */ } setRec([]); }}>Effacer</button><ul role="list">{rec.map((r) => <li key={r.h}><a href={r.h}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v5l3 2M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9z" /></svg><span>{r.l}</span></a></li>)}</ul></div>}
      {tete && <div className="s-p"><b>Souvent cherchés</b><div className="chips">{souvent.length > 0 && souvent.map(([s, l]) => <a key={s} href={`/quand-acheter/${s}/`} onClick={va(`/quand-acheter/${s}/`, l)}>{l}</a>)}</div></div>}
    </div>}
    {/* Index pas encore arrivé : des lignes grisées à la place du vide, le temps du chargement. */}
    {!link && w.length > 0 && !idx && panne && <ul role="list" onMouseDown={garde}><li className="empty">La recherche ne répond pas.</li><li className="pg"><button type="button" onClick={() => { setPanne(false); start(); }}>Réessayer</button></li></ul>}
    {!link && w.length > 0 && attente && !panne && <ul role="list" className="s-sk" aria-busy="true"><li className="sr" role="status">Recherche en cours…</li>{[0, 1, 2, 3].slice(0, pop ? 4 : 3).map((k) => <li key={k} aria-hidden="true"><span>{vignettes && <i className="sk sk-img" />}<i className="sk sk-t" /><i className="sk sk-p" /></span></li>)}</ul>}
    {!link && w.length > 0 && !attente && <ul role="list" onMouseDown={garde} onTouchMove={() => { if (pop) (document.activeElement as HTMLElement)?.blur(); }}>{pg.length > 0 && <li className="s-g">Conseils</li>}{pg.map((p) => <li key={p.href} className="pg"><a href={p.href}><span>{p.label}</span></a></li>)}
      {!exact && list.length > 0 && <li className="empty">Pas de résultat exact. Les plus proches :</li>}
      {exact && list.length > 0 && <li className="s-g">Modèles et prix</li>}
      {list.slice(0, max - pg.length).map((i) => <li key={i.slug}><a href={`/produit/${i.slug}/`} onClick={va(`/produit/${i.slug}/`, i.n > 1 ? i.gb ?? i.name : i.name)}>{vignettes && <i className="s-i">{i.img && <img src={i.img} alt="" width={48} height={48} loading="lazy" />}</i>}<span>{i.type && `${i.type} `}{i.n > 1 ? i.gb : i.name}{i.n > 1 && <small> {i.n} versions</small>}</span><b className={i.stock ? undefined : "s-no"}>{i.stock ? <>{i.n > 1 && <small>dès </small>}{i.price}{i.via && <small className="s-ch">{i.via}</small>}</> : "Indisponible"}</b></a></li>)}
      {list.length > max - pg.length && <li className="pg"><a href={`/produits/?q=${encodeURIComponent(q.trim())}`}><span>Voir les {list.length} produits</span></a></li>}
      {!list.length && !pg.length && <li className="empty">Aucun produit suivi ne correspond.</li>}{!list.length && !pg.length && <li className="pg"><a href="/ajouter/"><span>Faire suivre un produit</span></a></li>}</ul>}
  </form>);
}
