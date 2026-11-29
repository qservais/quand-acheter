"use client";
import { useEffect, useState } from "react";
const norm = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Filtre la liste déjà présente dans la page : sans JavaScript, tous les produits restent visibles.
export default function Filter() {
  const [q, setQ] = useState(""), [n, setN] = useState<number | null>(null);
  useEffect(() => setQ(new URLSearchParams(location.search).get("q") ?? ""), []);
  useEffect(() => {
    const focus = () => { if (location.hash === "#f") document.getElementById("f")?.focus(); };
    focus(); addEventListener("hashchange", focus); return () => removeEventListener("hashchange", focus);
  }, []);
  useEffect(() => {
    document.getElementById("liste")?.toggleAttribute("data-q", q.trim() !== "");
    const w = norm(q).split(/\s+/).filter(Boolean); let k = 0;
    document.querySelectorAll<HTMLElement>("#liste section").forEach((s) => { let shown = 0;
      s.querySelectorAll<HTMLElement>(".product").forEach((p) => { const ok = w.every((x) => norm(p.querySelector(".line1")?.textContent ?? "").includes(x)); p.hidden = !ok; if (ok) shown++; });
      s.hidden = !shown; k += shown; });
    setN(k);
  }, [q]);
  return (<form className="search wide-search" role="search" action="/produits/" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}><label htmlFor="f">Rechercher un produit</label>
    <input id="f" name="q" type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} /><p aria-live="polite" className="muted">{n === null ? "" : n ? `${n} produit${n > 1 ? "s" : ""}` : "Aucun produit. Essayez une marque ou un modèle."}</p></form>);
}
