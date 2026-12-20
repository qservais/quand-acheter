"use client";
import { useEffect, useMemo, useRef, useState } from "react";
type Point = { d: string; p: number; s: number; a?: 1 };
// Les prix d'un autre magasin : pts = changements de prix, d = dernier relevé.
export type Shop = { id: string; name: string; pts: [string, number, 1?][]; d: string; stock: boolean; store?: boolean };
type Dom = [x0: number, x1: number, y0: number, y1: number];
const DAY = 864e5, ALL = 1e5;
const RANGES = [["7 j", 7], ["1 mois", 30], ["3 mois", 91], ["6 mois", 183], ["1 an", 365], ["2 ans", 730], ["Tout", ALL]] as const;
// Une couleur fixe par magasin, distinctes deux à deux, daltonisme compris.
const HUE: Record<string, string> = { coolblue: "#e8190c", gomibo: "#2468e0", alternate: "#782bab", electrodepot: "#eb47a9", artcraft: "#950448", bol: "#0f8a79" };
const hue = (id: string) => HUE[id] ?? "#5c5c63";
// Formateurs créés une seule fois (un par jeu d'options) : toLocaleString en recrée un à chaque appel.
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" }), EUR0 = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }), N1 = new Intl.NumberFormat("fr-BE", { maximumFractionDigits: 1 });
const DF = new Map<string, Intl.DateTimeFormat>();
const eur = (n: number) => EUR.format(n);
// Étiquettes du graphique : même formateur que le reste du site (« 596 € », « € 596 » en néerlandais) ; sous 100 €, les centimes quand il y en a.
const short = (n: number) => (n < 100 && !Number.isInteger(Math.round(n * 100) / 100) ? EUR : EUR0).format(n);
const fmt = (d: string | number, o: Intl.DateTimeFormatOptions) => {
  const k = JSON.stringify(o), x = new Date(d); let f = DF.get(k);
  if (!f) DF.set(k, f = new Intl.DateTimeFormat("fr-BE", { timeZone: "UTC", ...o }));
  return isNaN(+x) ? "Invalid Date" : f.format(x);
};
const day = (d: string | number) => fmt(d, { day: "numeric", month: "short", year: "numeric" });
const pct = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${N1.format(Math.abs(n))} %`;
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

// sans : une série qui n'est pas un magasin (prix officiel…) : « le plus bas » au lieu de « le moins cher chez ».
// actuel : prix actuel de la fiche quand il vient d'un autre magasin que celui de la fiche (lib/prix-actuel, le même que la jauge) : l'en-tête et la légende le citent.
type Actuel = { p: number; name: string; d: string };
type Props = { history: Point[]; merchant: string; id: string; shops: Shop[]; bol?: [string, number][]; sans?: boolean; actuel?: Actuel };
// Prix bol reçu en direct (Offres) : la série n'apparaît qu'avec un prix à jour ; moins cher que le prix actuel (ou seul en stock), il le devient, comme dans la jauge.
export default function PriceChart({ bol, ...p }: Props) {
  const [live, setLive] = useState<{ prix: number; nom: string } | null>(null);
  useEffect(() => { const on = (e: Event) => setLive((e as CustomEvent).detail); addEventListener("qa-bol", on); return () => removeEventListener("qa-bol", on); }, []);
  const props = useMemo(() => { if (!live) return p; const d = new Date().toISOString().slice(0, 10), pts: [string, number][] = [...(bol ?? []).filter((x) => x[0] < d), [d, live.prix]];
    const base = p.actuel?.p ?? (p.history.at(-1)?.s ? p.history.at(-1)!.p : Infinity), actuel = live.prix < base ? { p: live.prix, name: live.nom, d } : p.actuel;
    return { ...p, actuel, shops: [...p.shops.filter((s) => s.id !== "bol"), { id: "bol", name: live.nom, pts, d, stock: true }] }; }, [live, bol, p.history, p.shops, p.merchant, p.id, p.actuel]); // eslint-disable-line react-hooks/exhaustive-deps
  return props.history.length < 2 && !props.shops.length ? <First h={props.history[0]} merchant={props.merchant} /> : <Chart {...props} />;
}

function Chart({ history, merchant, id, shops, sans, actuel }: Props) {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(720);
  const [range, setRange] = useState<number>(ALL), [at, setAt] = useState<number | null>(null);
  // Au doigt, le navigateur envoie « pointerleave » puis le focus juste après le toucher : on garde le point touché
  // (pas d'effacement hors souris, pas de retour au dernier point si le focus suit un toucher).
  const tape = useRef(0);
  const ts = useMemo(() => history.map((h) => Date.parse(h.d)), [history]);
  const multi = shops.length > 0;
  const lines = useMemo(() => shops.map((x) => ({ ...x, c: hue(x.id), end: Date.parse(x.d), pt: x.pts.map(([d, p, a]) => ({ t: Date.parse(d), p, a })), now: x.pts.at(-1)![1] })), [shops]);
  const n = history.length, last = Math.max(ts[n - 1], ...lines.map((x) => x.end)), few = n < 4;
  const tags = [{ name: merchant, v: history[n - 1].p }, ...lines.map((x) => ({ name: x.name, v: x.now }))];

  // Une période n'est proposée que si elle contient au moins deux prix et montre autre chose que la précédente.
  const usable = useMemo(() => {
    let seen = 1;
    const r = RANGES.filter(([, d]) => { const k = ts.filter((t) => t >= last - d * DAY).length; if (k > seen) { seen = k; return true; } return false; });
    return r.length && r.at(-1)![1] !== ALL ? [...r.slice(0, -1), RANGES[RANGES.length - 1]] : r;
  }, [ts, last]);

  const start = Math.max(0, ts.findIndex((t) => t >= last - range * DAY));
  const view = history.slice(start), prices = view.map((h) => h.p);
  const lo = Math.min(...prices), hi = Math.max(...prices), avg = prices.reduce((a, b) => a + b, 0) / prices.length;
  // Repères à droite d'une courbe seule ; la marge droite se règle sur la plus longue étiquette réellement affichée (libellés traduits compris).
  const now = history[n - 1], reperes: [string, number][] = hi === lo ? [["Prix", hi]] : [["Haut", hi], ["Moy.", avg], ["Bas", lo], ...(w >= 520 && now.p !== hi && now.p !== lo ? [["Actuel", now.p] as [string, number]] : [])];
  const large = Math.max(...reperes.map(([k, v]) => `${k} ${short(v)}`.length));
  const H = w < 520 ? 270 : 380, P = w < 520 ? { l: 10, r: multi ? 40 + 8 * Math.max(...tags.map((x) => short(x.v).length)) : 28 + 8 * large, t: 18, b: 34 } : { l: 62, r: multi ? Math.max(130, 46 + 7.6 * Math.max(...tags.map((x) => `${x.name} ${short(x.v)}`.length))) : Math.max(130, 28 + 8 * large), t: 20, b: 38 };
  const goal = useMemo<Dom>(() => {
    const carry = start > 0 && !history[start].a && !history[start - 1].a ? [history[start - 1].p] : [];
    const v = [...history.slice(start).map((h) => h.p), ...carry, ...lines.flatMap((x) => x.pt.filter((q, k) => q.t >= last - range * DAY || k === x.pt.length - 1).map((q) => q.p))], a = Math.min(...v), b = Math.max(...v), pad = (b - a) * 0.16 || b * 0.04;
    const t0 = Math.min(ts[0], ...lines.map((x) => x.pt[0].t)), x0 = range === ALL ? (t0 === last ? last - 30 * DAY : t0) : Math.max(t0, last - range * DAY);
    return [x0, last === x0 ? last + DAY : last, a - pad * 2.1, b + pad];
  }, [history, ts, range, start, last, lines]);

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
  const from = range === ALL ? -Infinity : last - range * DAY;
  const pool = [...view.map((h, k) => ({ t: ts[start + k], p: h.p, name: merchant })), ...lines.filter((x) => x.stock || x.store).flatMap((x) => [...x.pt.filter((q) => q.t >= from), { t: x.end, p: x.now }].map((q) => ({ ...q, name: x.name })))];
  const low = Math.min(...pool.map((q) => q.p)), best = Math.max(...pool.map((q) => q.p)) > low ? pool.filter((q) => q.p === low).reduce((a, b) => (b.t >= a.t ? b : a)) : null;
  const bx = best ? X(best.t) : 0, by = best ? Y(low) : 0;
  const bl = best ? `${short(low)}${multi ? `, ${best.name}` : ""}, ${day(best.t)}` : "", bw = bl.length * 6.9 + 22, bxl = Math.max(2, Math.min(Math.max(bx - bw / 2, P.l + 4), R - bw - 4));
  const mark = (k: string, v: number, c = "") => ({ k, v, c, y: Y(v), ly: Y(v) });
  const marks = multi ? [mark(merchant, now.p, hue(id)), ...lines.map((x) => mark(x.name, x.now, x.c))] : reperes.map(([k, v]) => mark(k, v));
  marks.sort((a, b) => a.y - b.y);
  const GAP = 20;
  marks.forEach((m, k) => { m.ly = Math.max(m.y, k ? marks[k - 1].ly + GAP : P.t); });
  for (let k = marks.length - 1; k >= 0; k--) marks[k].ly = Math.min(marks[k].ly, k === marks.length - 1 ? B - 6 : marks[k + 1].ly - GAP);

  const spanDays = (x1 - x0) / DAY, count = Math.max(2, Math.min(6, Math.floor((R - P.l) / 115) + 1));
  const xl = Array.from({ length: count }, (_, k) => x0 + ((x1 - x0) * k) / (count - 1))
    .map((t) => ({ t, s: spanDays > 300 ? fmt(t, { month: "short", year: "numeric" }) : fmt(t, { day: "numeric", month: "short" }) }))
    .filter((l, k, a) => !k || l.s !== a[k - 1].s);

  // Dates parcourues : celles de tous les magasins.
  const steps = [...new Set([...ts.slice(start), ...lines.flatMap((x) => [...x.pt.map((q) => q.t), x.end]).filter((t) => t >= x0 && t >= from)])].sort((a, b) => a - b), m = steps.length;
  const i = at === null ? m - 1 : Math.max(0, Math.min(m - 1, at)), st = steps[i];
  // Entre deux relevés, notre dernier prix tient ; un ancien prix ne vaut que pour sa date.
  const mi = ts.findLastIndex((t) => t <= st), sel = mi >= 0 && (ts[mi] === st || !history[mi].a) ? history[mi] : null;
  const row = [...(sel ? [{ name: merchant, c: hue(id), p: sel.p, note: sel.a ? "ancien prix" : sel.s ? "" : "indisponible" }] : []),
    ...lines.flatMap((x) => { const q = st <= x.end ? x.pt.findLast((y) => y.t <= st) : undefined; return q && (!q.a || q.t === st) ? [{ name: x.name, c: x.c, p: q.p, note: q.a ? "ancien prix" : x.stock || st < x.end ? "" : x.store ? "selon le magasin" : "indisponible" }] : []; })].sort((a, b) => a.p - b.p);
  const sx = X(st), sy = sel ? Y(sel.p) : row.length ? Y(row[0].p) : P.t;
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    tape.current = Date.now();
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let b = 0; for (let k = 0; k < m; k++) if (Math.abs(X(steps[k]) - x) <= Math.abs(X(steps[b]) - x)) b = k;
    setAt(b);
  };
  const key = (e: React.KeyboardEvent) => {
    const to = ({ ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: m - 1 } as Record<string, number>)[e.key];
    if (e.key === "Escape") setAt(null);
    if (to !== undefined) { e.preventDefault(); setAt(Math.max(0, Math.min(m - 1, to))); }
  };
  // Prix actuel venu d'un autre magasin (le même que la jauge) : l'en-tête le montre, avec la variation de ce magasin quand sa courbe la donne.
  const ailleurs = actuel && actuel.name !== merchant ? actuel : undefined, aPts = ailleurs ? lines.find((x) => x.name === ailleurs.name)?.pts : undefined;
  const aPrev = aPts && aPts.length > 1 && aPts.at(-1)![1] === ailleurs!.p ? aPts.at(-2) : undefined;
  const prev = history[n - 2], tipW = multi ? (w < 520 ? 190 : 230) : w < 520 ? 132 : 200, tipH = multi ? 54 + 24 * row.length : 112;
  const table = [...history.map((h) => ({ d: h.d, p: h.p, name: merchant, k: h.a ? "Ancien prix" : "Relevé" })), ...shops.flatMap((x) => x.pts.map(([d, p, a]) => ({ d, p, name: x.name, k: a ? "Ancien prix" : "Relevé" })))].sort((a, b) => b.d.localeCompare(a.d) || a.p - b.p);
  return (<figure className="qc">
    <div className="qc-head">
      <div>{ailleurs ? <><span className="qc-sub">{ailleurs.name} · {day(ailleurs.d)}</span><strong className="qc-price">{eur(ailleurs.p)}</strong>
        <div className="qc-changes">{aPrev ? <Change from={aPrev[1]} to={ailleurs.p} label={`depuis le ${day(aPrev[0])}${aPrev[2] ? " (ancien prix)" : ""}`} /> : <span>Le moins cher en stock</span>}
          <span>{`${merchant}\u00a0: ${eur(now.p)}`}{now.s ? "" : " (indisponible)"}</span></div></>
      : <><span className="qc-sub">{merchant} · {day(now.d)}</span><strong className="qc-price">{eur(now.p)}</strong>
        <div className="qc-changes">{prev ? <Change from={prev.p} to={now.p} label={`depuis le ${day(prev.d)}${prev.a ? " (ancien prix)" : ""}`} /> : <span>Premier relevé</span>}
          {view.length > 2 && <Change from={view[0].p} to={now.p} label={`sur la période, depuis le ${day(view[0].d)}`} />}</div></>}
        {best && <p className="qc-best">{sans ? (now.p === low ? <><b>Prix le plus bas</b> de la période</> : <>Le plus bas de la période : <b>{eur(low)}</b>, le {day(best.t)}</>) : best.name === merchant && now.p === low ? <><b>Prix le plus bas</b> de la période, chez {merchant}</> : <>Le moins cher : <b>{eur(low)}</b> chez {best.name}, le {day(best.t)}</>}</p>}</div>
      {usable.length > 1 && <div className="qc-ranges" role="group" aria-label="Période">{usable.map(([l, d]) =>
        <button key={l} type="button" aria-pressed={range === d} onClick={() => { setRange(d); setAt(null); }}>{l}</button>)}</div>}
    </div>
    <div ref={box} className="qc-plot" tabIndex={0} role="slider" aria-label="Parcourir les prix, flèches gauche et droite" aria-valuemin={1} aria-valuemax={m} aria-valuenow={i + 1}
      aria-valuetext={`${day(st)} : ${row.map((x) => `${multi ? `${x.name} ` : ""}${eur(x.p)}${x.note ? `, ${x.note}` : ""}`).join(" ; ")}`}
      onPointerDown={pick} onPointerMove={pick} onPointerLeave={(e) => { if (e.pointerType === "mouse") setAt(null); }} onPointerCancel={() => setAt(null)} onFocus={() => { if (Date.now() - tape.current > 800) setAt((v) => v ?? m - 1); }} onBlur={() => setAt(null)} onKeyDown={key}>
      <svg viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
        <defs><linearGradient id="qc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--red)" stopOpacity=".2" /><stop offset="1" stopColor="var(--red)" stopOpacity="0" /></linearGradient>
          <clipPath id="qc-clip"><rect x={P.l - 8} y={P.t - 10} width={R - P.l + 16} height={B - P.t + 10} /></clipPath></defs>
        {band && <rect className="qc-band" x={P.l} y={bandTop} width={R - P.l} height={bandH} />}
        {w >= 520 && ticks(y0, y1, 4).map((v) => <g key={v}><line className="qc-grid" x1={P.l} x2={R} y1={Y(v)} y2={Y(v)} /><text x={P.l - 10} y={Y(v) + 5} textAnchor="end">{short(v)}</text></g>)}
        <line className="qc-base" x1={P.l} x2={R} y1={B} y2={B} />
        {xl.map((l, k) => <text key={k} x={X(l.t)} y={H - 10} textAnchor={k === 0 ? "start" : k === count - 1 ? "end" : "middle"}>{l.s}</text>)}
        <g clipPath="url(#qc-clip)"><g>
          <path d={area} fill="url(#qc-fill)" />
          {lines.map((x) => <path key={x.id} className="qc-shop" stroke={x.c} d={x.pt.map((q, k) => (k && !x.pt[k - 1].a ? `H${X(q.t)}V${Y(q.p)}` : `M${X(q.t)},${Y(q.p)}`)).join("") + `H${X(x.end)}`} />)}{lines.map((x) => x.pt.some((q) => q.a) && <path key={x.id} className="qc-shop old" stroke={x.c} d={x.pt.map((q, k) => (k && x.pt[k - 1].a ? `M${X(x.pt[k - 1].t)},${Y(x.pt[k - 1].p)}L${X(q.t)},${Y(q.p)}` : "")).join("")} />)}<path className="qc-dash" d={dash.join("")} /><path className="qc-line" d={solid.join("")} />
          {history.map((h, k) => (h.a || n < 40 || k === n - 1) && <circle key={k} className={h.a ? "qc-arch" : "qc-own"} cx={X(ts[k])} cy={Y(h.p)} r={h.a ? 4.5 : 5} />)}
          {lines.map((x) => <g key={x.id}>{x.pt.length < 25 && x.pt.map((q) => <circle key={q.t} className="qc-dotp" fill={x.c} cx={X(q.t)} cy={Y(q.p)} r={5} />)}<circle className="qc-dotp" fill={x.c} cx={X(x.end)} cy={Y(x.now)} r={5.5} /></g>)}
        </g></g>
        {best && <g className="qc-low"><line x1={bx} x2={bx} y1={by} y2={B} /><circle cx={bx} cy={by} r={8} /><rect x={bxl} y={by + 13} width={bw} height={25} rx={12.5} /><text x={bxl + bw / 2} y={by + 30} textAnchor="middle">{bl}</text></g>}
        {marks.map((m) => <g key={m.k}>{m.k === "Moy." && <line className="qc-avg" x1={P.l} x2={R} y1={m.y} y2={m.y} />}
          <path className="qc-lead" d={`M${R + 4},${m.y}L${R + 14},${m.ly}`} />{m.c && <circle fill={m.c} cx={R + 20} cy={m.ly} r={5} />}<text className={m.k === "Moy." ? "" : "qc-strong"} x={R + (m.c ? 30 : 18)} y={m.ly + 5}>{m.c && w < 520 ? "" : `${m.k} `}{short(m.v)}</text></g>)}
        {at !== null && <><line className="qc-cross" x1={sx} x2={sx} y1={P.t} y2={B} />{!multi && <line className="qc-cross" x1={P.l} x2={R} y1={sy} y2={sy} />}{multi ? row.map((x) => <circle key={x.name} className="qc-focus" style={{ fill: x.c }} cx={sx} cy={Y(x.p)} r={7} />) : sel && <circle className={`qc-focus${sel.a ? " a" : ""}`} cx={sx} cy={sy} r={7} />}</>}
      </svg>
      {at !== null && <div className="qc-tip" aria-hidden="true" style={{ width: tipW, transform: `translate(${Math.round(sx + 14 + tipW > w ? Math.max(0, sx - 14 - tipW) : sx + 14)}px, ${Math.round(sy > H / 2 ? Math.max(0, sy - tipH) : sy + 14)}px)` }}>
        {multi ? <><span>{day(st)}</span>{row.map((x) => <span key={x.name} className="qc-row"><i style={{ background: x.c }} />{x.name}<b>{eur(x.p)}</b>{x.note && <small>{x.note}</small>}</span>)}</>
          : sel && <><b>{eur(sel.p)}</b><span>{day(st)}</span>
            {i > 0 && <span>{sel.p < view[0].p ? "▼" : sel.p > view[0].p ? "▲" : "="} {pct((sel.p / view[0].p - 1) * 100)}{w < 520 ? "" : " sur la période"}</span>}
            {sel.a && <span>○ Ancien prix</span>}{!sel.s && <span>Indisponible</span>}</>}</div>}
    </div>
    <ul className="qc-legend">
      {multi ? [{ name: merchant, c: hue(id), v: now.p, n: now.s ? "" : "indisponible" }, ...lines.map((x) => ({ name: x.name, c: x.c, v: x.now, n: x.stock ? "" : x.store ? "selon le magasin" : "indisponible" }))].sort((a, b) => a.v - b.v).map((x) => <li key={x.name}><i style={{ background: x.c }} />{x.name} <b>{eur(x.v)}</b>{x.n && ` (${x.n})`}</li>) : history.some((h) => !h.a) && <li><i className="own" />Prix relevé</li>}{history.some((h) => h.a) && <li><i className="arch" />Ancien prix</li>}
      {best && <li><i className="low" />{sans ? "Le plus bas" : "Le moins cher"}</li>}
      {band && <li><i className="band" />Zone bon prix : jusqu’à {short(third)}</li>}
    </ul>
    <figcaption className="sr">{merchant}, du {day(view[0].d)} au {day(now.d)} : {view.length} prix, entre {eur(lo)} et {eur(hi)}, moyenne {eur(avg)}. Prix actuel {eur((ailleurs ?? now).p)}{ailleurs ? ` chez ${ailleurs.name}` : ""}.{lines.map((x) => ` ${x.name} : ${eur(x.now)} le ${day(x.d)}.`).join("")}</figcaption>
    <details className="acc"><summary>Voir tous les prix</summary><div className="qc-table" tabIndex={0} role="group" aria-label="Tous les prix"><table><thead><tr><th scope="col">Date</th><th scope="col">Prix</th>{multi && <th scope="col">Magasin</th>}<th scope="col">Type</th></tr></thead>
      <tbody>{table.map((h, k) => <tr key={k}><td>{day(h.d)}</td><td>{eur(h.p)}</td>{multi && <td>{h.name}</td>}<td>{h.k}</td></tr>)}</tbody></table></div></details>
  </figure>);
}
