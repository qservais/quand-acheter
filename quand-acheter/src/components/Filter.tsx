"use client";
import { useEffect, useRef, useState } from "react";
import { query, score, search, words } from "@/lib/search";
import type { Page } from "./Search";
type Row = { el: HTMLElement; hay: string[] };
// Filtre la liste déjà présente dans la page : sans JavaScript, tous les produits restent visibles.
export default function Filter({ pages }: { pages: Page[] }) {
  const [q, setQ] = useState(""), [n, setN] = useState<number | null>(null), [exact, setExact] = useState(true), [pg, setPg] = useState<Page[]>([]), rows = useRef<Row[] | null>(null);
  useEffect(() => setQ(new URLSearchParams(location.search).get("q") ?? ""), []);
  useEffect(() => {
    const focus = () => { if (location.hash === "#f") document.getElementById("f")?.focus(); };
    focus(); addEventListener("hashchange", focus); return () => removeEventListener("hashchange", focus);
  }, []);
  useEffect(() => {
    const w = query(q), on = w.length > 0; document.getElementById("liste")?.toggleAttribute("data-q", on);
    rows.current ??= [...document.querySelectorAll<HTMLElement>("#liste section")].flatMap((s) => { const cat = s.querySelector("h2")?.textContent ?? ""; return [...s.querySelectorAll<HTMLElement>(".product")].map((el) => ({ el, hay: words(`${el.querySelector(".line1 span")?.textContent ?? ""} ${cat}`) })); });
    const r = on ? search(q, rows.current, (x) => x.hay) : { list: rows.current, exact: true }, keep = new Set(r.list.map((x) => x.el));
    // Les meilleurs résultats remontent dans leur rayon, et le rayon le plus pertinent passe en tête.
    const rank = new Map(r.list.map((x, i) => [x.el, i]));
    rows.current.forEach((x) => { x.el.hidden = !keep.has(x.el); x.el.style.order = on ? String(rank.get(x.el) ?? 0) : ""; });
    document.querySelectorAll<HTMLElement>("#liste section").forEach((s) => { const ps = [...s.querySelectorAll<HTMLElement>(".product")].filter((p) => !p.hidden); s.hidden = !ps.length; s.style.order = on ? String(Math.min(...ps.map((p) => rank.get(p) ?? 0), 1e6)) : ""; });
    setN(r.list.length); setExact(r.exact);
    setPg(on && r.exact ? pages.map((p) => ({ p, s: score(w, words(p.keys), true) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.p) : []);
  }, [q, pages]);
  return (<form className="search wide-search" role="search" action="/produits/" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}><label htmlFor="f">Rechercher un produit</label>
    <input id="f" name="q" type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} /><p aria-live="polite" className="muted">{n === null ? "" : !n ? "Aucun produit. Essayez une marque ou un modèle." : exact ? `${n} produit${n > 1 ? "s" : ""}` : `Pas de résultat exact. ${n} produit${n > 1 ? "s" : ""} proche${n > 1 ? "s" : ""}.`}</p>
    {pg.length > 0 && <div className="chips">{pg.map((p) => <a key={p.href} href={p.href}>{p.label}</a>)}</div>}</form>);
}
