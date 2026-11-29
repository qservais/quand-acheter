"use client";
import { useMemo, useState } from "react";
type Point = { d: string; p: number; s: number; a?: 1 };
const RANGES = [["7 j", 7], ["1 mois", 30], ["3 mois", 90], ["1 an", 365], ["Tout", 1e5]] as const;
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const day = (d: string | number, y = false) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", ...(y && { year: "numeric" }), timeZone: "UTC" });
const pct = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("fr-BE", { maximumFractionDigits: 1 })} %`;
const W = 960, H = 360, P = { l: 8, r: 84, t: 28, b: 34 };

// Courbe de cours interactive. En escalier : un prix reste valable jusqu'au relevé suivant.
export default function PriceChart({ history, merchant }: { history: Point[]; merchant: string }) {
  const [range, setRange] = useState<number>(1e5);
  const [at, setAt] = useState<number | null>(null);
  const last = Date.parse(history.at(-1)!.d), span = (last - Date.parse(history[0].d)) / 864e5;
  const pts = useMemo(() => {
    const t = last - range * 864e5, inside = history.filter((h) => Date.parse(h.d) >= t);
    const before = history.filter((h) => Date.parse(h.d) < t).at(-1);
    return before && !before.a ? [{ ...before, d: new Date(t).toISOString().slice(0, 10) }, ...inside] : inside;
  }, [history, range, last]);
  const xs = pts.map((h) => Date.parse(h.d)), ys = pts.map((h) => h.p);
  const lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.2 || hi * 0.04;
  const y0 = lo - pad, y1 = hi + pad, x0 = xs[0], x1 = xs.at(-1)!;
  const X = (t: number) => (x1 === x0 ? (W - P.r + P.l) / 2 : P.l + ((t - x0) / (x1 - x0)) * (W - P.l - P.r));
  const Y = (v: number) => P.t + (1 - (v - y0) / (y1 - y0)) * (H - P.t - P.b);
  // Les prix archivés sont trop espacés pour être reliés : points seuls. La ligne ne couvre que nos relevés.
  const own = pts.map((h, i) => ({ ...h, x: xs[i] })).filter((h) => !h.a);
  const line = own.map((h, i) => (i ? `H${X(h.x)}V${Y(h.p)}` : `M${X(h.x)},${Y(h.p)}`)).join("");
  const i = at === null ? pts.length - 1 : Math.min(at, pts.length - 1), cur = pts[i];
  const delta = cur.p - pts[0].p, dir = delta < 0 ? "down" : delta > 0 ? "up" : "flat";
  const pick = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect(), x = ((clientX - r.left) / r.width) * W;
    let b = 0; xs.forEach((t, k) => { if (Math.abs(X(t) - x) < Math.abs(X(xs[b]) - x)) b = k; }); setAt(b);
  };
  return (<figure className="market">
    <div className="market-head">
      <div><span className="muted">{merchant} · {day(cur.d, true)}{cur.a ? " · prix archivé" : ""}</span><strong>{eur(cur.p)}</strong>
        <span className={`delta ${dir}`}>{dir === "down" ? "▼" : dir === "up" ? "▲" : "="} {eur(Math.abs(delta))} ({pct((delta / pts[0].p) * 100)}) <small>sur la période</small></span></div>
      <div className="ranges" role="group" aria-label="Période">{RANGES.map(([l, n], k) => {
        const off = n < 1e5 && k > 0 && span <= RANGES[k - 1][1];
        return <button key={l} type="button" aria-pressed={range === n} disabled={off || (n < 1e5 && span < 1)} onClick={() => { setRange(n); setAt(null); }}>{l}</button>; })}</div>
    </div>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" tabIndex={0} aria-label={`Prix du ${day(pts[0].d, true)} au ${day(pts.at(-1)!.d, true)}, entre ${eur(lo)} et ${eur(hi)}. Flèches gauche et droite pour parcourir.`}
      onPointerMove={(e) => pick(e.clientX, e.currentTarget)} onPointerDown={(e) => pick(e.clientX, e.currentTarget)} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
      onKeyDown={(e) => { const s = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (s) { e.preventDefault(); setAt(Math.max(0, Math.min(pts.length - 1, i + s))); } }}>
      <line className="grid" x1={P.l} x2={W - P.r} y1={H - P.b} y2={H - P.b} />
      {own.length > 1 && <><path className="area" d={`${line}V${H - P.b}H${X(own[0].x)}Z`} /><path className="line" d={line} /></>}
      <line className="low" x1={P.l} x2={W - P.r} y1={Y(lo)} y2={Y(lo)} /><text className="axis" x={W - P.r + 10} y={Y(lo) + 5}>bas {Math.round(lo)} €</text>
      {hi > lo && <><line className="grid" x1={P.l} x2={W - P.r} y1={Y(hi)} y2={Y(hi)} /><text className="axis" x={W - P.r + 10} y={Y(hi) + 5}>haut {Math.round(hi)} €</text></>}
      {at !== null && <line className="cross" x1={X(xs[i])} x2={X(xs[i])} y1={P.t} y2={H - P.b} />}
      {pts.map((h, k) => h.a && <circle key={h.d} className="arch" cx={X(xs[k])} cy={Y(h.p)} r={6} />)}
      <circle className="dot" cx={X(xs[i])} cy={Y(cur.p)} r={7} />
      <text className="axis" x={x1 === x0 ? X(x0) : P.l} y={H - 8} textAnchor={x1 === x0 ? "middle" : "start"}>{day(pts[0].d)}</text>
      {x1 > x0 && <text className="axis" x={W - P.r} y={H - 8} textAnchor="end">{day(pts.at(-1)!.d)}</text>}
    </svg>
    {history.some((h) => h.a) && <p className="muted">○ Prix archivés par la <a href="https://web.archive.org" rel="noopener" target="_blank">Wayback Machine</a>, donnés à titre indicatif et non pris en compte dans l’avis.</p>}
    {history.filter((h) => !h.a).length < 2 && <p className="muted">Premier relevé effectué. La courbe se trace à partir du deuxième.</p>}
    <details><summary>Voir tous les relevés</summary><table><thead><tr><th>Date</th><th>Prix</th></tr></thead>
      <tbody>{[...history].reverse().map((h) => <tr key={h.d}><td>{day(h.d, true)}</td><td>{eur(h.p)}{h.a ? " (archivé)" : ""}</td></tr>)}</tbody></table></details>
  </figure>);
}
