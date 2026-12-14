"use client";
import { useState } from "react";
import { fine } from "@/lib/typo";
import { BESOINS, choisir, compris, lireEnvie, type Item } from "@/lib/besoin";
import "./besoin.css";
// Champ « Décrivez votre besoin » d'un rayon : la phrase du visiteur devient trois choix, calculés dans le navigateur.
const eur = (x: number) => x.toLocaleString("fr-BE", { style: "currency", currency: "EUR", minimumFractionDigits: x % 1 ? 2 : 0 });
const specs = (i: Item) => [i.mah && `${i.mah.toLocaleString("fr-BE")} mAh`, i.w && `${i.w} W`, i.mag && "magnétique"].filter(Boolean).join(" · ");
export default function Besoin({ cat, items }: { cat: string; items: Item[] }) {
  const b = BESOINS[cat], [t, setT] = useState(""), [q, setQ] = useState<string | null>(null);
  if (!b) return null;
  const e = q === null ? null : lireEnvie(q), r = e && choisir(items, e), vu = e ? compris(e) : [];
  const lancer = (x: string) => { setT(x); setQ(x); };
  return (
    <section className="bs" aria-labelledby="bs-t">
      <h2 id="bs-t"><label htmlFor="bs-q">{b.titre}</label></h2>
      <p className="bs-l">{fine("Écrivez ce qu’il vous faut avec vos mots : on choisit trois modèles en stock, au prix d’aujourd’hui.")}</p>
      <form className="bs-f" role="search" onSubmit={(ev) => { ev.preventDefault(); setQ(t); }}>
        <input id="bs-q" type="search" aria-label={b.titre} value={t} onChange={(ev) => setT(ev.target.value)} placeholder={b.ph} autoComplete="off" enterKeyHint="search" maxLength={200} />
        <button type="submit" className="btn">Trouver</button>
      </form>
      <div className="bs-ex" aria-label="Exemples">{b.exemples.map((x) => <button key={x} type="button" onClick={() => lancer(x)} aria-pressed={q === x}>{fine(x)}</button>)}</div>
      <div aria-live="polite">{r && <>
        <p className="bs-vu">{vu.length ? <>Compris : {vu.map((x) => <em key={x}>{x}</em>)}</> : <>Aucun critère reconnu : voici les modèles les plus équilibrés.</>}
          {r.assoupli.length > 0 && <span> Rien ne coche tout : on a laissé de côté {r.assoupli.join(", ")}.</span>}</p>
        {r.choix.length ? <ol className="bs-r">{r.choix.map(({ titre, it }) => <li key={it.s}><a href={`/produit/${it.s}/`}>
          <small>{titre}</small>
          <span className="bs-img">{it.i && <img src={it.i} alt="" width={120} height={120} loading="lazy" />}</span>
          <b>{it.n}</b>
          <span className="bs-sp">{specs(it)}</span>
          <span className="bs-p"><strong>{eur(it.p)}</strong>{it.m && <> chez {it.m}</>}{it.bas && <i>Prix bas</i>}</span>
        </a></li>)}</ol> : <p className="bs-vu">Aucun modèle en stock pour l’instant.</p>}
      </>}</div>
    </section>
  );
}
