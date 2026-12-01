"use client";
import { useEffect, useRef, useState } from "react";
import Select from "./Select";
export type VM = { n: string; s: string; i: string; p: number; l: number; ld: string; k: number; m: string };
export type VC = { slug: string; name: string; list: VM[] };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: Number.isInteger(n) ? 0 : 2 });
const day = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
// Deux modèles au choix dans un même rayon. Sans JavaScript, les duels ci-dessous restent la page.
export default function Versus({ cats, pages, start }: { cats: VC[]; pages: Record<string, string>; start: [string, number, number] }) {
  const [on, setOn] = useState(false), [c, setC] = useState(start[0]), [a, setA] = useState(start[1]), [b, setB] = useState(start[2]), first = useRef(true);
  const list = (cats.find((x) => x.slug === c) ?? cats[0]).list;
  // Le choix est dans l'adresse : on peut le partager ou revenir en arrière.
  useEffect(() => { const q = new URLSearchParams(location.search), k = cats.find((x) => x.slug === q.get("r")); if (k) { const x = k.list.findIndex((m) => m.s === q.get("a")), y = k.list.findIndex((m) => m.s === q.get("b")); setC(k.slug); if (x >= 0) setA(x); if (y >= 0) setB(y); } setOn(true); }, [cats]);
  useEffect(() => { if (!on) return; if (first.current) { first.current = false; return; } const u = new URL(location.href); u.searchParams.set("r", c); u.searchParams.set("a", list[a].s); u.searchParams.set("b", list[b].s); history.replaceState(history.state, "", u); }, [on, c, a, b, list]);
  if (!on) return <div className="vs vs-wait" aria-hidden="true" />;
  const A = list[a], B = list[b], same = a === b, g = Math.round((A.p - B.p) * 100) / 100, win = g > 0 ? B : A, href = pages[`${A.n}|${B.n}`] ?? pages[`${B.n}|${A.n}`];
  const opts = list.map((m, i) => ({ v: String(i), l: m.n }));
  return (<section className="vs" aria-label="Choisir deux modèles">
    <div className="chips vs-c" role="group" aria-label="Rayon">{cats.map((x) => <button key={x.slug} type="button" aria-pressed={x.slug === c} onClick={() => { setC(x.slug); setA(0); setB(1); }}>{x.name}</button>)}</div>
    <div className="vs-g">{[[A, a, setA, "Premier modèle"], [B, b, setB, "Second modèle"]].map(([m, i, put, label], k) => { const M = m as VM, w = !same && g !== 0 && win === M; return (<div key={k} className={`vs-s${w ? " win" : ""}`}>
      <Select label={label as string} value={String(i)} options={opts} onChange={(v) => (put as (n: number) => void)(Number(v))} />
      <a href={`/produit/${M.s}/`}><span className="vs-i">{M.i && <img key={M.i} src={M.i} alt="" width={240} height={240} />}</span><b>{M.n}</b><strong>dès {eur(M.p)}</strong><small>chez {M.m}</small><dl><div><dt>Plus bas connu</dt><dd>{eur(M.l)}<span>{day(M.ld)}</span></dd></div><div><dt>Versions en stock</dt><dd>{M.k}</dd></div></dl></a></div>); })}<i className="vs-o" aria-hidden="true">ou</i></div>
    <p className="vs-r" role="status">{same ? "Choisissez deux modèles différents." : g === 0 ? <><b>Même prix</b> aujourd’hui : {eur(A.p)}.</> : <><b>{eur(Math.abs(g))} de moins</b> pour {win.n} ({Math.round((Math.abs(g) / Math.max(A.p, B.p)) * 100)} %).</>}</p>
    {!same && href && <p className="all"><a className="btn" href={`/comparer/${href}/`}>Voir le comparatif complet</a></p>}
  </section>);
}
