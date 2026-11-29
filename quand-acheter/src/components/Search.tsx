"use client";
import { useState } from "react";
type Item = { slug: string; name: string; price: string };
const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export default function Search({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  const words = norm(q).split(/\s+/).filter(Boolean);
  const found = words.length ? items.filter((i) => words.every((w) => norm(i.name).includes(w))).slice(0, 8) : [];
  return (<form className="search" role="search" action="/produits/">
    <label htmlFor="q">Quel produit voulez-vous acheter ?</label>
    <input id="q" name="q" type="search" enterKeyHint="search" autoCorrect="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Quel produit voulez-vous acheter ?" autoComplete="off" />
    {words.length > 0 && <ul aria-live="polite">{found.map((i) => <li key={i.slug}><a href={`/produit/${i.slug}/`}><span>{i.name}</span><b>{i.price}</b></a></li>)}
      {!found.length && <li className="empty">Aucun produit suivi ne correspond. Essayez une marque ou un modèle.</li>}</ul>}
  </form>);
}
