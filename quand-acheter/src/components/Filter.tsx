"use client";
import { useEffect, useMemo, useState } from "react";
import { query, score, search, words } from "@/lib/search";
import { split } from "@/lib/title";
import { index, type Db } from "./Search";
// Cherche dans tout le catalogue ; sans JavaScript, les rayons restent visibles.
export default function Filter({ total }: { total: number }) {
  const [q, setQ] = useState(""), [db, setDb] = useState<Db | null>(null);
  useEffect(() => { const x = new URLSearchParams(location.search).get("q") ?? ""; if (x) setQ(x);
    const focus = () => { if (location.hash === "#f") document.getElementById("f")?.focus(); };
    focus(); addEventListener("hashchange", focus); return () => removeEventListener("hashchange", focus); }, []);
  const w = useMemo(() => query(q), [q]), on = w.length > 0;
  useEffect(() => { if (on && !db) index().then(setDb, () => {}); }, [on, db]);
  const idx = useMemo(() => db ? { it: new Map(db.items.map((i) => [i.slug, words(`${i.name} ${i.cat}`)])), pg: new Map(db.pages.map((p) => [p.href, words(p.keys)])) } : null, [db]);
  const r = useMemo(() => on && db && idx ? search(q, db.items, (i) => idx.it.get(i.slug)!, (i) => i.stock ? 3 : 0) : null, [on, db, idx, q]);
  const pg = useMemo(() => r?.exact && db && idx ? db.pages.map((p) => ({ p, s: score(w, idx.pg.get(p.href)!, true), n: idx.pg.get(p.href)!.length })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.n - b.n).slice(0, 3).map((x) => x.p) : [], [r, db, idx, w]);
  const n = r ? r.list.length : null;
  const hide = on && n !== 0;
  useEffect(() => { document.getElementById("liste")?.toggleAttribute("hidden", hide); document.querySelector(".jump")?.toggleAttribute("hidden", hide); }, [hide]);
  return (<><form className="search wide-search" role="search" action="/produits/" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}><label htmlFor="f">Rechercher un produit</label>
    <input id="f" name="q" type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} value={q} onFocus={() => { if (!db) index().then(setDb, () => {}); }} onChange={(e) => setQ(e.target.value)} /><p aria-live="polite" className="muted">{!on ? `${total} produits` : n === null ? "" : !n ? "Aucun produit. Essayez une marque ou un modèle." : r!.exact ? `${n} produit${n > 1 ? "s" : ""}` : `Pas de résultat exact. ${n} produit${n > 1 ? "s" : ""} proche${n > 1 ? "s" : ""}.`}</p>
    {n === 0 && <p className="all"><a className="btn" href={/^https?:\/\//i.test(q.trim()) ? `/ajouter/?u=${encodeURIComponent(q.trim())}` : "/ajouter/"}>Faire suivre un produit</a></p>}
    {pg.length > 0 && <div className="chips">{pg.map((p) => <a key={p.href} href={p.href}>{p.label}</a>)}</div>}</form>
    {r && n! > 0 && <div className="products edge full found">{r.list.slice(0, 60).map((i) => { const s = split(i.name); return <a key={i.slug} href={`/produit/${i.slug}/`} className="product"><span className="shot">{i.img && <img src={i.img} alt="" width={300} height={300} loading="lazy" decoding="async" />}{!i.stock && <span className="tag none">Indisponible</span>}</span><span className="line1"><span className="nm"><span className="nm-b">{s.base}</span>{s.specs.length > 0 && <>{" "}<small>{s.specs.join(", ")}</small></>}</span><b>{i.price}</b></span>{i.via && <span className="via">chez {i.via}</span>}</a>; })}</div>}</>);
}
