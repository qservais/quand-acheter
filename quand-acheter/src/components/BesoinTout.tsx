"use client";
import { useMemo, useState } from "react";
import { choisirT, comprisT, lireEnvieT, deplier, type Face, type ItemC, type ItemT } from "@/lib/besoin-tout";
import "./besoin.css";
// « Décrivez votre besoin » des rayons sans moteur propre : la phrase du visiteur devient trois choix, calculés dans le navigateur.
const eur = (x: number) => x.toLocaleString("fr-BE", { style: "currency", currency: "EUR", minimumFractionDigits: x % 1 ? 2 : 0 });
export default function BesoinTout({ pre, c, faces, marques, exemples, ph }: { pre: string; c: ItemC[]; faces: Face[]; marques: string[]; exemples: string[]; ph: string }) {
  const items = useMemo(() => deplier(pre, c), [pre, c]);
  const [t, setT] = useState(""), [q, setQ] = useState<string | null>(null);
  const e = q === null || !q.trim() ? null : lireEnvieT(q, faces, marques), r = e && choisirT(items, e, faces), vu = e && r ? comprisT(e, faces, r.lus) : [];
  const lib = (k: string) => { const [id, v] = k.split(":"); return faces.find((f) => f.id === id)?.opts.find((o) => o.v === v)?.l; };
  const specs = (i: ItemT) => [i.b, ...i.f.map(lib)].filter(Boolean).slice(0, 3).join(" · ");
  const lancer = (x: string) => { setT(x); setQ(x); };
  return (
    <section className="bs" aria-labelledby="bs-t">
      <h2 id="bs-t">Décrivez votre besoin</h2>
      <p className="bs-l">Écrivez ce qu’il vous faut avec vos mots : on choisit trois modèles en stock, au prix d’aujourd’hui.</p>
      <form className="bs-f" role="search" onSubmit={(ev) => { ev.preventDefault(); setQ(t); }}>
        <input id="bs-q" type="search" aria-label="Décrivez votre besoin" value={t} onChange={(ev) => setT(ev.target.value)} placeholder={ph} autoComplete="off" enterKeyHint="search" maxLength={200} />
        <button type="submit" className="btn">Trouver</button>
      </form>
      <div className="bs-ex" aria-label="Exemples">{exemples.map((x) => <button key={x} type="button" onClick={() => lancer(x)} aria-pressed={q === x}>{x}</button>)}</div>
      <div aria-live="polite">{r && <>
        <p className="bs-vu">{vu.length ? <>Compris : {vu.map((x) => <em key={x}>{x}</em>)}</> : <>Aucun critère reconnu : voici les modèles les plus intéressants du moment.</>}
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
