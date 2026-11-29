"use client";
import { useEffect, useMemo, useRef, useState } from "react";
type Point = { d: string; p: number; s: number; a?: 1 };
type Dom = [x0: number, x1: number, y0: number, y1: number];
const DAY = 864e5, ALL = 1e5;
const RANGES = [["7 j", 7], ["1 mois", 30], ["3 mois", 91], ["6 mois", 183], ["1 an", 365], ["2 ans", 730], ["Tout", ALL]] as const;
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const short = (n: number) => `${n.toLocaleString("fr-BE", { maximumFractionDigits: n < 100 ? 2 : 0 })} €`;
const fmt = (d: string | number, o: Intl.DateTimeFormatOptions) => new Date(d).toLocaleDateString("fr-BE", { timeZone: "UTC", ...o });
const day = (d: string | number) => fmt(d, { day: "numeric", month: "short", year: "numeric" });
const pct = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("fr-BE", { maximumFractionDigits: 1 })} %`;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Change({ from, to, label }: { from: number; to: number; label: string }) {
  const d = to - from, dir = d < 0 ? "down" : d > 0 ? "up" : "flat";
  return <span className={`qc-change ${dir}`}><b>{dir === "down" ? "▼ −" : dir === "up" ? "▲ +" : "= "}{eur(Math.abs(d))} ({pct((d / from) * 100)})</b> {label}</span>;
}

// Graduations rondes (1, 2, 2,5 ou 5 × 10ⁿ).
function ticks(a: number, b: number, n: number) {
  const raw = (b - a) / n, pow = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((k) => k * pow).find((k) => k >= raw)!;
  const out: number[] = [];
  for (let v = Math.ceil(a / step) * step; v <= b; v += step) out.push(v);
  return out;
}

// Un seul prix connu : le point est placé au bout d'un mois vide, la courbe se construit au relevé suivant.
function First({ h, merchant }: { h: Point; merchant: string }) {
  const t = Date.parse(h.d), Y = [h.p * 1.1, h.p, h.p * 0.9];
  return (<figure className="qc">
    <div className="qc-head"><div><span className="qc-sub">{merchant} · {day(h.d)}</span><strong className="qc-price">{eur(h.p)}</strong><div className="qc-changes"><span>Premier relevé</span></div></div></div>
    <div className="qc-plot qc-first" role="img" aria-label={`${merchant}, premier relevé le ${day(h.d)} : ${eur(h.p)}`}>
      {Y.map((v, k) => <span key={k} className={`qc-y${k === 1 ? " on" : ""}`} style={{ top: `${14 + k * 34}%` }}>{short(Math.round(v))}</span>)}
      <i className="qc-dot" /><span className="qc-now">Actuel {short(h.p)}</span>
      <div className="qc-x">{[30, 20, 10, 0].map((d) => <span key={d}>{fmt(t - d * DAY, { day: "numeric", month: "short" })}</span>)}</div>
    </div></figure>);
}

export default function PriceChart(props: { history: Point[]; merchant: string }) {
  return props.history.length < 2 ? <First h={props.history[0]} merchant={props.merchant} /> : <Chart {...props} />;
}

function Chart({ history, merchant }: { history: Point[]; merchant: string }) {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(720);
  const [range, setRange] = useState<number>(ALL), [at, setAt] = useState<number | null>(null);
  const ts = useMemo(() => history.map((h) => Date.parse(h.d)), [history]);
  const n = history.length, last = ts[n - 1], few = n < 4;
  const H = w < 520 ? 270 : 380, P = w < 520 ? { l: 10, r: 28 + 8 * (short(Math.max(...history.map((h) => h.p))).length + 5), t: 18, b: 34 } : { l: 62, r: 130, t: 20, b: 38 };

  // Une période n'est proposée que si elle contient au moins deux prix et montre autre chose que la précédente.
  const usable = useMemo(() => {
    let seen = 1;
    const r = RANGES.filter(([, d]) => { const k = ts.filter((t) => t >= last - d * DAY).length; if (k > seen) { seen = k; return true; } return false; });
    return r.length && r.at(-1)![1] !== ALL ? [...r.slice(0, -1), RANGES[RANGES.length - 1]] : r;
  }, [ts, last]);

  const start = Math.max(0, ts.findIndex((t) => t >= last - range * DAY));
  const view = history.slice(start), prices = view.map((h) => h.p);
  const lo = Math.min(...prices), hi = Math.max(...prices), avg = prices.reduce((a, b) => a + b, 0) / prices.length;
  const goal = useMemo<Dom>(() => {
    const carry = start > 0 && !history[start].a && !history[start - 1].a ? [history[start - 1].p] : [];
    const v = [...history.slice(start).map((h) => h.p), ...carry], a = Math.min(...v), b = Math.max(...v), pad = (b - a) * 0.16 || b * 0.04;
    const x0 = range === ALL ? ts[0] : Math.max(ts[0], last - range * DAY);
    return [x0, last === x0 ? last + DAY : last, a - pad * 2.1, b + pad];
  }, [history, ts, range, start, last]);

  // Transition entre deux périodes : on interpole les bornes des axes.
  const [dom, setDom] = useState<Dom>(goal), cur = useRef<Dom>(goal);
  useEffect(() => {
    const from = cur.current; if (from.every((v, i) => v === goal[i])) return;
    const put = (d: Dom) => { cur.current = d; setDom(d); };
    if (calm()) { put(goal); return; }
    let id = 0; const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 480)), e = 1 - (1 - k) ** 3;
      put(k === 1 ? goal : (from.map((v, i) => v + (goal[i] - v) * e) as Dom));
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [goal]);
  useEffect(() => {
    const el = box.current!, set = () => setW(Math.max(240, Math.round(el.clientWidth)));
    set(); const o = new ResizeObserver(set); o.observe(el); return () => o.disconnect();
  }, []);

  const [x0, x1, y0, y1] = dom, R = w - P.r, B = H - P.b;
  const X = (t: number) => P.l + ((t - x0) / (x1 - x0)) * (R - P.l), Y = (v: number) => P.t + (1 - (v - y0) / (y1 - y0)) * (B - P.t);
  // Trait plein en escalier entre nos relevés ; pointillé dès qu'un ancien prix est concerné ou qu'il y a trop peu de points.
  const solid: string[] = [], dash: string[] = [];
  let area = `M${X(ts[0])},${Y(history[0].p)}`;
  for (let k = 1; k < n; k++) {
    const a = `M${X(ts[k - 1])},${Y(history[k - 1].p)}`, x = X(ts[k]), y = Y(history[k].p);
    if (few || history[k].a || history[k - 1].a) { dash.push(`${a}L${x},${y}`); area += `L${x},${y}`; } else { solid.push(`${a}H${x}V${y}`); area += `H${x}V${y}`; }
  }
  area += `V${B}H${X(ts[0])}Z`;

  const all = history.map((h) => h.p), min = Math.min(...all), third = min + (Math.max(...all) - min) / 3;
  const bandTop = Math.max(P.t, Y(third)), bandH = B - bandTop, band = n > 3 && third > min && bandH > 0;
  // Le moins cher de la période affichée (le plus récent à égalité).
  const best = hi > lo ? start + view.findLastIndex((h) => h.p === lo) : -1, bx = best < 0 ? 0 : X(ts[best]), by = best < 0 ? 0 : Y(lo);
  const bl = best < 0 ? "" : `${short(lo)}, ${day(history[best].d)}`, bw = bl.length * 6.9 + 22, bxl = Math.max(2, Math.min(Math.max(bx - bw / 2, P.l + 4), R - bw - 4));
  const now = history[n - 1], mark = (k: string, v: number) => ({ k, v, y: Y(v), ly: Y(v) });
  const marks = hi === lo ? [mark("Prix", hi)] : [mark("Haut", hi), mark("Moy.", avg), mark("Bas", lo), ...(w >= 520 && now.p !== hi && now.p !== lo ? [mark("Actuel", now.p)] : [])];
  marks.sort((a, b) => a.y - b.y);
  const GAP = 20;
  marks.forEach((m, k) => { m.ly = Math.max(m.y, k ? marks[k - 1].ly + GAP : P.t); });
  for (let k = marks.length - 1; k >= 0; k--) marks[k].ly = Math.min(marks[k].ly, k === marks.length - 1 ? B - 6 : marks[k + 1].ly - GAP);

  const spanDays = (x1 - x0) / DAY, count = Math.max(2, Math.min(6, Math.floor((R - P.l) / 115) + 1));
  const xl = Array.from({ length: count }, (_, k) => x0 + ((x1 - x0) * k) / (count - 1))
    .map((t) => ({ t, s: spanDays > 300 ? fmt(t, { month: "short", year: "numeric" }) : fmt(t, { day: "numeric", month: "short" }) }))
    .filter((l, k, a) => !k || l.s !== a[k - 1].s);

  const i = at === null ? n - 1 : Math.max(start, Math.min(n - 1, at)), sel = history[i], sx = X(ts[i]), sy = Y(sel.p);
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let b = start; for (let k = start; k < n; k++) if (Math.abs(X(ts[k]) - x) <= Math.abs(X(ts[b]) - x)) b = k;
    setAt(b);
  };
  const key = (e: React.KeyboardEvent) => {
    const to = ({ ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: start, End: n - 1 } as Record<string, number>)[e.key];
    if (e.key === "Escape") setAt(null);
    if (to !== undefined) { e.preventDefault(); setAt(Math.max(start, Math.min(n - 1, to))); }
  };
  const prev = history[n - 2], tipW = w < 520 ? 132 : 200;
  return (<figure className="qc">
    <div className="qc-head">
      <div><span className="qc-sub">{merchant} · {day(now.d)}</span><strong className="qc-price">{eur(now.p)}</strong>
        <div className="qc-changes"><Change from={prev.p} to={now.p} label={`depuis le ${day(prev.d)}${prev.a ? " (ancien prix)" : ""}`} />
          {view.length > 2 && <Change from={view[0].p} to={now.p} label={`sur la période, depuis le ${day(view[0].d)}`} />}</div>
        {best >= 0 && <p className="qc-best">{now.p === lo ? <><b>Prix le plus bas</b> de la période, chez {merchant}</> : <>Le moins cher : <b>{eur(lo)}</b> chez {merchant}, le {day(history[best].d)}</>}</p>}</div>
      {usable.length > 1 && <div className="qc-ranges" role="group" aria-label="Période">{usable.map(([l, d]) =>
        <button key={l} type="button" aria-pressed={range === d} onClick={() => { setRange(d); setAt(null); }}>{l}</button>)}</div>}
    </div>
    <div ref={box} className="qc-plot" tabIndex={0} role="slider" aria-label="Parcourir les prix, flèches gauche et droite" aria-valuemin={1} aria-valuemax={view.length} aria-valuenow={i - start + 1}
      aria-valuetext={`${day(sel.d)} : ${eur(sel.p)}${sel.a ? ", ancien prix" : ""}${sel.s ? "" : ", indisponible"}`}
      onPointerDown={pick} onPointerMove={pick} onPointerLeave={() => setAt(null)} onPointerCancel={() => setAt(null)} onFocus={() => setAt((v) => v ?? n - 1)} onBlur={() => setAt(null)} onKeyDown={key}>
      <svg viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
        <defs><linearGradient id="qc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--red)" stopOpacity=".2" /><stop offset="1" stopColor="var(--red)" stopOpacity="0" /></linearGradient>
          <clipPath id="qc-clip"><rect x={P.l - 8} y={P.t - 10} width={R - P.l + 16} height={B - P.t + 10} /></clipPath></defs>
        {band && <rect className="qc-band" x={P.l} y={bandTop} width={R - P.l} height={bandH} />}
        {w >= 520 && ticks(y0, y1, 4).map((v) => <g key={v}><line className="qc-grid" x1={P.l} x2={R} y1={Y(v)} y2={Y(v)} /><text x={P.l - 10} y={Y(v) + 5} textAnchor="end">{short(v)}</text></g>)}
        <line className="qc-base" x1={P.l} x2={R} y1={B} y2={B} />
        {xl.map((l, k) => <text key={k} x={X(l.t)} y={H - 10} textAnchor={k === 0 ? "start" : k === count - 1 ? "end" : "middle"}>{l.s}</text>)}
        <g clipPath="url(#qc-clip)"><g className="qc-draw">
          <path d={area} fill="url(#qc-fill)" /><path className="qc-dash" d={dash.join("")} /><path className="qc-line" d={solid.join("")} />
          {history.map((h, k) => (h.a || n < 40 || k === n - 1) && <circle key={k} className={h.a ? "qc-arch" : "qc-own"} cx={X(ts[k])} cy={Y(h.p)} r={h.a ? 4.5 : 5} />)}
        </g></g>
        {best >= 0 && <g className="qc-low"><line x1={bx} x2={bx} y1={by} y2={B} /><circle cx={bx} cy={by} r={8} /><rect x={bxl} y={by + 13} width={bw} height={25} rx={12.5} /><text x={bxl + bw / 2} y={by + 30} textAnchor="middle">{bl}</text></g>}
        {marks.map((m) => <g key={m.k}>{m.k === "Moy." && <line className="qc-avg" x1={P.l} x2={R} y1={m.y} y2={m.y} />}
          <path className="qc-lead" d={`M${R + 4},${m.y}L${R + 14},${m.ly}`} /><text className={m.k === "Moy." ? "" : "qc-strong"} x={R + 18} y={m.ly + 5}>{m.k} {short(m.v)}</text></g>)}
        {at !== null && <><line className="qc-cross" x1={sx} x2={sx} y1={P.t} y2={B} /><line className="qc-cross" x1={P.l} x2={R} y1={sy} y2={sy} /><circle className={`qc-focus${sel.a ? " a" : ""}`} cx={sx} cy={sy} r={7} /></>}
      </svg>
      {at !== null && <div className="qc-tip" aria-hidden="true" style={{ width: tipW, transform: `translate(${Math.round(sx + 14 + tipW > w ? Math.max(0, sx - 14 - tipW) : sx + 14)}px, ${Math.round(sy > H / 2 ? Math.max(0, sy - 112) : sy + 14)}px)` }}>
        <b>{eur(sel.p)}</b><span>{day(sel.d)}</span>
        {i > start && <span>{sel.p < view[0].p ? "▼" : sel.p > view[0].p ? "▲" : "="} {pct((sel.p / view[0].p - 1) * 100)}{w < 520 ? "" : " sur la période"}</span>}
        {sel.a && <span>○ Ancien prix</span>}{!sel.s && <span>Indisponible</span>}</div>}
    </div>
    <ul className="qc-legend">
      {history.some((h) => !h.a) && <li><i className="own" />Prix relevé</li>}{history.some((h) => h.a) && <li><i className="arch" />Ancien prix</li>}
      {best >= 0 && <li><i className="low" />Le moins cher</li>}
      {band && <li><i className="band" />Zone bon prix : jusqu’à {short(third)}</li>}
    </ul>
    <figcaption className="sr">{merchant}, du {day(view[0].d)} au {day(now.d)} : {view.length} prix, entre {eur(lo)} et {eur(hi)}, moyenne {eur(avg)}. Prix actuel {eur(now.p)}.</figcaption>
    <details className="acc"><summary>Voir tous les prix</summary><div className="qc-table" tabIndex={0} role="group" aria-label="Tous les prix"><table><thead><tr><th scope="col">Date</th><th scope="col">Prix</th><th scope="col">Type</th></tr></thead>
      <tbody>{history.toReversed().map((h, k) => <tr key={k}><td>{day(h.d)}</td><td>{eur(h.p)}</td><td>{h.a ? "Ancien prix" : "Relevé"}</td></tr>)}</tbody></table></div></details>
  </figure>);
}
