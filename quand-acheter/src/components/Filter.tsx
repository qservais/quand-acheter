"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { query } from "@/lib/search";
import { chercher, preparer } from "@/lib/resultats";
import { split } from "@/lib/title";
import { enListe } from "../../config/types-produit.mjs";
import Facets, { VIDE, ecrire, garde, lire, range, type F } from "./Facets";
import { index, parModele, useCodes, type Db } from "./Search";
import type { Souvent } from "@/lib/souvent";
// Cherche dans tout le catalogue ; sans JavaScript, les rayons restent visibles.
// vide : pistes montrées quand rien ne correspond (rayons, produits populaires, rendus par la page), à la place du catalogue entier.
export default function Filter({ total, vide, souvent }: { total: number; vide?: ReactNode; souvent: Souvent }) {
  const [q, setQ] = useState(""), [db, setDb] = useState<Db | null>(null), [cat, setCat] = useState(""), [more, setMore] = useState(60), [f, setF] = useState<F>(VIDE), [lu, setLu] = useState(false);
  useEffect(() => { const sp = new URLSearchParams(location.search), x = sp.get("q") ?? ""; if (x) { setQ(x); setCat(sp.get("rayon") ?? ""); setF(lire(sp)); } setLu(true);
    const focus = () => { if (location.hash === "#f") document.getElementById("f")?.focus(); };
    focus(); addEventListener("hashchange", focus); return () => removeEventListener("hashchange", focus); }, []);
  const w = useMemo(() => query(q), [q]), on = w.length > 0;
  // Index introuvable : on montre au moins le pied de page (le catalogue reste masqué derrière la recherche).
  useEffect(() => { if (on && !db) index().then(setDb, () => document.documentElement.removeAttribute("data-q")); }, [on, db]);
  const idx = useMemo(() => db ? preparer(db) : null, [db]), [repertoire, demander] = useCodes();
  const res = useMemo(() => on && db && idx ? chercher(q, db, idx, repertoire ?? null) : null, [on, db, idx, q, repertoire]);
  const attend = !!res?.attendCodes && repertoire === undefined; useEffect(() => { if (attend) demander(); }, [attend, demander]);
  // Code tapé, répertoire des codes en route : on attend avant d'annoncer « aucun produit ».
  const r = useMemo(() => res && !(attend && !res.tous.length) ? { list: res.tous, exact: res.exact, code: res.code } : null, [res, attend]), pg = r ? res!.pages : [];
  // Rayons présents dans les résultats, du plus pertinent au moins pertinent.
  const cats = useMemo(() => { const m = new Map<string, number>(); parModele(r?.list ?? []).forEach((i) => { if (i.cat) m.set(i.cat, (m.get(i.cat) ?? 0) + 1); }); return [...m].sort((a, b) => b[1] - a[1]); }, [r]);
  const pick = cats.some(([c]) => c === cat) ? cat : "", base = useMemo(() => r ? (pick ? r.list.filter((i) => i.cat === pick) : r.list) : [], [r, pick]), shown = useMemo(() => parModele(range(f, base.filter((i) => garde(f, i))), f.tri === "cher" || f.tri === "baisse"), [base, f]), modeles = useMemo(() => parModele(base).length, [base]);
  const change = (g: F) => { setF(g); setMore(60); }, rayon = (c: string) => { setCat(c); change({ ...f, min: 0, max: 0, marques: [] }); };
  // L’adresse garde la recherche et le rayon : on peut la partager ou revenir en arrière. Rien n'est écrit avant la lecture de l'adresse (lu) :
  // au premier rendu q vaut encore "", et l'effet effaçait ?q=… jusqu'à l'arrivée de l'index.
  useEffect(() => { if (!lu || (!r && on)) return; const u = new URL(location.href), before = u.search; if (on) u.searchParams.set("q", q); else u.searchParams.delete("q"); if (on && pick) u.searchParams.set("rayon", pick); else u.searchParams.delete("rayon"); ecrire(u.searchParams, on ? f : VIDE); if (u.search !== before && (on || before)) history.replaceState(history.state, "", u); }, [lu, r, on, q, pick, f]);
  const n = r ? modeles : null, k = shown.length;
  const hide = on;
  useEffect(() => { document.getElementById("liste")?.toggleAttribute("hidden", hide); document.querySelector(".jump-bar")?.toggleAttribute("hidden", hide); }, [hide]);
  // html[data-q] (posé avant le premier affichage par app/produits/page.tsx) masque le catalogue et le pied : retiré une fois l'adresse lue,
  // dès que les résultats sont là (ou qu'il n'y a pas de vraie recherche). Le pied arrive alors sous les résultats, sans rien déplacer.
  useEffect(() => { if (lu && (!on || r)) document.documentElement.removeAttribute("data-q"); }, [lu, on, r]);
  useEffect(() => () => document.documentElement.removeAttribute("data-q"), []);
  return (<><form className="search wide-search" role="search" action="/produits/" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}><label htmlFor="f">Rechercher un produit</label>
    <input id="f" name="q" type="search" placeholder="Ex. : iPhone 17, Dyson, PS5…" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} value={q} onFocus={() => { if (!db) index().then(setDb, () => {}); }} onChange={(e) => { setQ(e.target.value); change({ ...f, min: 0, max: 0, marques: [] }); }} /><p aria-live="polite" className="muted">{!on ? `${total.toLocaleString("fr-BE")} produits` : n === null ? "" : !n ? "Aucun produit. Essayez une marque ou un modèle." : r!.exact ? `${k} produit${k > 1 ? "s" : ""}` : `Pas de résultat exact. ${n} produit${n > 1 ? "s" : ""} proche${n > 1 ? "s" : ""}.`}</p>
    {n === 0 && <p className="all"><a className="btn" href={/^https?:\/\//i.test(q.trim()) ? `/ajouter/?u=${encodeURIComponent(q.trim())}` : "/ajouter/"}>Faire suivre un produit</a></p>}
    {pg.length > 0 && <div className="chips">{pg.map((p) => <a key={p.href} href={p.href}>{p.label}</a>)}</div>}</form>
    {n === 0 && <><section className="lot lot-full" aria-labelledby="vide-s"><h2 id="vide-s">Souvent cherchés</h2><div className="chips">{souvent.map(([s, l]) => <a key={s} href={`/quand-acheter/${s}/`}>{l}</a>)}</div></section>{vide}</>}
    {r && cats.length > 1 && <div className="chips rayons" role="group" aria-label="Filtrer par catégorie"><button type="button" aria-pressed={!pick} onClick={() => rayon("")}>Tout <small>{parModele(r.list).length}</small></button>{cats.map(([c, k]) => <button key={c} type="button" aria-pressed={pick === c} onClick={() => rayon(pick === c ? "" : c)}>{c} <small>{k}</small></button>)}</div>}
    {r && n! > 0 && <Facets all={base} n={k} f={f} set={change}><div className="products edge full found">{shown.slice(0, more).map((i) => { const l = enListe(i.n > 1 ? i.gb! : i.name, i.c, !pick && cats.length > 1), s = split(l.nom); if (i.n > 1) s.specs.push(`${i.n} versions`); return <a key={i.slug} href={`/produit/${i.slug}/`} className="product"><span className="shot">{i.img && <img src={i.img} alt="" width={300} height={300} loading="lazy" decoding="async" />}{!i.stock && <span className="tag none">Indisponible</span>}</span><span className="line1"><span className="nm"><span className="nm-b">{l.type ? `${l.type} ${s.base}` : s.base}</span>{s.specs.length > 0 && <>{" "}<small>{s.specs.join(", ")}</small></>}</span><b>{i.n > 1 && (!f.tri || f.tri === "prix") && <small className="des">dès </small>}{i.price}</b></span>{i.via && <span className="via">chez {i.via}</span>}</a>; })}</div>
    {shown.length > more && <p className="all"><button type="button" className="btn" onClick={() => setMore(more + 60)}>Voir plus <small>{more} sur {k}</small></button></p>}</Facets>}</>);
}
