"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { styles } from "@/lib/series";
type Point = { d: string; p: number; s: number; a?: 1 };
// Les prix d'un autre magasin : pts = changements de prix, d = dernier relevé.
export type Shop = { id: string; name: string; pts: [string, number, 1?][]; d: string; stock: boolean; store?: boolean };
type Dom = [x0: number, x1: number, y0: number, y1: number];
const DAY = 864e5, ALL = 1e5;
const RANGES = [["7 j", 7], ["1 mois", 30], ["3 mois", 91], ["6 mois", 183], ["1 an", 365], ["2 ans", 730], ["Tout", ALL]] as const;
// Repère d'un magasin : rond, carré, triangle ou losange (lib/series), à la même couleur que son trait.
const forme = (f: number, r: number) => f === 1 ? `M${-r * 0.88},${-r * 0.88}h${r * 1.76}v${r * 1.76}h${-r * 1.76}z` : f === 2 ? `M0,${-r * 1.2}L${r * 1.15},${r * 0.85}H${-r * 1.15}z` : f === 3 ? `M0,${-r * 1.25}L${r * 1.25},0L0,${r * 1.25}L${-r * 1.25},0z` : `M${-r},0a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;
const Repere = ({ x, y, f, c, r = 5, vide, cl = "qc-dotp" }: { x: number; y: number; f: number; c: string; r?: number; vide?: boolean; cl?: string }) => <path className={cl} d={forme(f, r)} transform={`translate(${x} ${y})`} style={vide ? { fill: "var(--soft)", stroke: c } : { fill: c }} />;
const Puce = ({ f, c }: { f: number; c: string }) => <svg className="qc-puce" viewBox="-8 -8 16 16" aria-hidden="true"><path d={forme(f, 5.6)} fill={c} /></svg>;
// Formateurs créés une seule fois (un par jeu d'options) : toLocaleString en recrée un à chaque appel.
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" }), EUR0 = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }), N1 = new Intl.NumberFormat("fr-BE", { maximumFractionDigits: 1 });
const DF = new Map<string, Intl.DateTimeFormat>();
const eur = (n: number) => EUR.format(n);
// Étiquettes du graphique : même formateur que le reste du site (« 596 € », « € 596 » en néerlandais) ; sous 100 €, les centimes quand il y en a.
const short = (n: number) => (n < 100 && !Number.isInteger(Math.round(n * 100) / 100) ? EUR : EUR0).format(n);
// Prix dans le graphique : exact au centime (les prix ronds sans « ,00 ») ; seules les graduations sont arrondies.
const exact = (n: number) => (Number.isInteger(n) ? short(n) : eur(n));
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
function First({ h, merchant, fini }: { h: Point; merchant: string; fini?: boolean }) {
  const t = Date.parse(h.d), Y = [h.p * 1.1, h.p, h.p * 0.9];
  return (<figure className="qc">
    <div className="qc-head"><div><span className="qc-sub">{merchant} · {day(h.d)}</span><strong className="qc-price">{eur(h.p)}</strong><div className="qc-changes"><span>Premier relevé</span></div></div></div>
    <div className="qc-plot qc-first" role="img" aria-label={`${merchant}, premier relevé le ${day(h.d)} : ${eur(h.p)}`}>
      {Y.map((v, k) => <span key={k} className={`qc-y${k === 1 ? " on" : ""}`} style={{ top: `${14 + k * 34}%` }}>{short(Math.round(v))}</span>)}
      <i className="qc-dot" /><span className="qc-now">{fini ? "Dernier" : "Actuel"} {exact(h.p)}</span>
      <div className="qc-x">{[30, 20, 10, 0].map((d) => <span key={d}>{fmt(t - d * DAY, { day: "numeric", month: "short" })}</span>)}</div>
    </div></figure>);
}

// sans : une série qui n'est pas un magasin (prix officiel…) : « le plus bas » au lieu de « le moins cher chez ».
// actuel : prix actuel de la fiche quand il vient d'un autre magasin que celui de la fiche (lib/prix-actuel, le même que la jauge) : l'en-tête et la légende le citent.
type Actuel = { p: number; name: string; d: string };
type Props = { history: Point[]; merchant: string; id: string; shops: Shop[]; bol?: [string, number][]; sans?: boolean; actuel?: Actuel; fini?: boolean };
// Prix bol reçu en direct (Offres) : la série n'apparaît qu'avec un prix à jour ; moins cher que le prix actuel (ou seul en stock), il le devient, comme dans la jauge.
export default function PriceChart({ bol, ...p }: Props) {
  const [live, setLive] = useState<{ prix: number; nom: string } | null>(null);
  useEffect(() => { const on = (e: Event) => setLive((e as CustomEvent).detail); addEventListener("qa-bol", on); return () => removeEventListener("qa-bol", on); }, []);
  const props = useMemo(() => { if (!live) return p; const d = new Date().toISOString().slice(0, 10), pts: [string, number][] = [...(bol ?? []).filter((x) => x[0] < d), [d, live.prix]];
    const base = p.actuel?.p ?? (p.history.at(-1)?.s ? p.history.at(-1)!.p : Infinity), actuel = live.prix < base ? { p: live.prix, name: live.nom, d } : p.actuel;
    return { ...p, actuel, shops: [...p.shops.filter((s) => s.id !== "bol"), { id: "bol", name: live.nom, pts, d, stock: true }] }; }, [live, bol, p.history, p.shops, p.merchant, p.id, p.actuel]); // eslint-disable-line react-hooks/exhaustive-deps
  return props.history.length < 2 && !props.shops.length ? <First h={props.history[0]} merchant={props.merchant} fini={props.fini} /> : <Chart {...props} />;
}

function Chart({ history, merchant, id, shops, sans, actuel }: Props) {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(720);
  const [range, setRange] = useState<number>(ALL), [at, setAt] = useState<number | null>(null);
  // Au doigt, le navigateur envoie « pointerleave » puis le focus juste après le toucher : on garde le point touché
  // (pas d'effacement hors souris, pas de retour au dernier point si le focus suit un toucher).
  const tape = useRef(0);
  const ts = useMemo(() => history.map((h) => Date.parse(h.d)), [history]);
  const multi = shops.length > 0;
  const st0 = useMemo(() => styles([id, ...shops.map((x) => x.id)]), [id, shops]), moi = st0.get(id)!;
  const lines = useMemo(() => shops.map((x) => ({ ...x, ...st0.get(x.id)!, end: Date.parse(x.d), pt: x.pts.map(([d, p, a]) => ({ t: Date.parse(d), p, a })), now: x.pts.at(-1)![1] })), [shops, st0]);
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
  const now = history[n - 1], reperes: [string, number][] = hi === lo ? [["Prix", hi]] : [["Haut", hi], ["Moy.", Math.round(avg)], ["Bas", lo], ...(w >= 520 && now.p !== hi && now.p !== lo ? [["Actuel", now.p] as [string, number]] : [])];
  const large = Math.max(...reperes.map(([k, v]) => `${k} ${exact(v)}`.length));
  const H = w < 520 ? 270 : 380, P = w < 520 ? { l: 14 + 7 * short(Math.max(hi, ...lines.map((x) => x.now))).length, r: multi ? 40 + 8 * Math.max(...tags.map((x) => short(x.v).length)) : 14, t: 18, b: 34 } : { l: 62, r: multi ? Math.max(130, 46 + 7.6 * Math.max(...tags.map((x) => `${x.name} ${exact(x.v)}`.length))) : Math.max(130, 28 + 8 * large), t: 20, b: 38 };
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
  // Rupture de stock : le dernier prix connu reste en trait fin, il n'était plus achetable.
  const solid: string[] = [], dash: string[] = [], vide: string[] = [];
  let area = `M${X(ts[0])},${Y(history[0].p)}`;
  for (let k = 1; k < n; k++) {
    const a = `M${X(ts[k - 1])},${Y(history[k - 1].p)}`, x = X(ts[k]), y = Y(history[k].p);
    if (few || history[k].a || history[k - 1].a) { dash.push(`${a}L${x},${y}`); area += `L${x},${y}`; } else { (history[k - 1].s ? solid : vide).push(`${a}H${x}`); solid.push(`M${x},${Y(history[k - 1].p)}V${y}`); area += `H${x}V${y}`; }
  }
  area += `V${B}H${X(ts[0])}Z`;

  const all = history.map((h) => h.p), min = Math.min(...all), third = min + (Math.max(...all) - min) / 3;
  const bandTop = Math.max(P.t, Y(third)), bandH = B - bandTop, band = !multi && n > 3 && third > min && bandH > 0; // Plusieurs magasins : la zone, calculée sur l'historique d'un seul, passerait pour un conseil valable chez tous.
  // Le moins cher de la période affichée (le plus récent à égalité).
  const from = range === ALL ? -Infinity : last - range * DAY;
  const pool = [...view.map((h, k) => ({ t: ts[start + k], p: h.p, name: merchant })), ...lines.filter((x) => x.stock || x.store).flatMap((x) => [...x.pt.filter((q) => q.t >= from), { t: x.end, p: x.now }].map((q) => ({ ...q, name: x.name })))];
  const low = Math.min(...pool.map((q) => q.p)), best = Math.max(...pool.map((q) => q.p)) > low ? pool.filter((q) => q.p === low).reduce((a, b) => (b.t >= a.t ? b : a)) : null;
  // Un magasin qui ne l’a plus reste dans le graphique et en bas du tableau, mais ne compte pas dans les bornes : on le dit.
  const epuise = lines.some((x) => !x.stock && !x.store);
  const sommet = pool.reduce((a, b) => (b.p > a.p || (b.p === a.p && b.t >= a.t) ? b : a));
  const bx = best ? X(best.t) : 0, by = best ? Y(low) : 0;
  const bl = best ? `${exact(low)}${multi ? `, ${best.name}` : ""}, ${day(best.t)}` : "", bw = bl.length * 6.9 + 22, bxl = Math.max(2, Math.min(Math.max(bx - bw / 2, P.l + 4), R - bw - 4));
  const mark = (k: string, v: number, c = "", f = 0) => ({ k, v, c, f, y: Y(v), ly: Y(v) });
  const marks = multi ? [mark(merchant, now.p, moi.c, moi.f), ...lines.map((x) => mark(x.name, x.now, x.c, x.f))] : w < 520 ? [] : reperes.map(([k, v]) => mark(k, v)); // Téléphone, courbe seule : les repères sont déjà au-dessus du graphique, la courbe prend toute la largeur.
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
  const row = [...(sel ? [{ name: merchant, ...moi, p: sel.p, note: sel.a ? "ancien prix" : sel.s ? "" : "indisponible" }] : []),
    ...lines.flatMap((x) => { const q = st <= x.end ? x.pt.findLast((y) => y.t <= st) : undefined; return q && (!q.a || q.t === st) ? [{ name: x.name, c: x.c, f: x.f, p: q.p, note: q.a ? "ancien prix" : x.stock || st < x.end ? "" : x.store ? "selon le magasin" : "indisponible" }] : []; })].sort((a, b) => a.p - b.p);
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
      <div className="qc-stats"><div>{ailleurs ? <><span className="qc-sub">{ailleurs.name} · {day(ailleurs.d)}</span><strong className="qc-price">{eur(ailleurs.p)}</strong>
        <div className="qc-changes">{aPrev ? <Change from={aPrev[1]} to={ailleurs.p} label={`depuis le ${day(aPrev[0])}${aPrev[2] ? " (ancien prix)" : ""}`} /> : <span>Le moins cher en stock</span>}
          <span>{`${merchant}\u00a0: ${eur(now.p)}`}{now.s ? "" : " (indisponible)"}</span></div></>
      : <><span className="qc-sub">{merchant} · {day(now.d)}</span><strong className="qc-price">{eur(now.p)}</strong>
        <div className="qc-changes">{prev ? <Change from={prev.p} to={now.p} label={`depuis le ${day(prev.d)}${prev.a ? " (ancien prix)" : ""}`} /> : <span>Premier relevé</span>}
          {view.length > 2 && <Change from={view[0].p} to={now.p} label={`sur la période, depuis le ${day(view[0].d)}`} />}</div></>}
        </div>
        {best && <div><span className="qc-sub">{epuise ? "Le plus bas, magasins en stock" : "Le plus bas"}</span><b className="qc-val">{eur(low)}</b><small>{sans ? "" : `${best.name}, `}{day(best.t)}</small></div>}
        {best && <div><span className="qc-sub">{epuise ? "Le plus haut, magasins en stock" : "Le plus haut"}</span><b className="qc-val">{eur(sommet.p)}</b><small>{sans ? "" : `${sommet.name}, `}{day(sommet.t)}</small></div>}</div>
      {usable.length > 1 && <div className="qc-ranges" role="group" aria-label="Période">{usable.map(([l, d]) =>
        <button key={l} type="button" aria-pressed={range === d} onClick={() => { setRange(d); setAt(null); }}>{l}</button>)}</div>}
    </div>
    <div ref={box} className="qc-plot" tabIndex={0} role="slider" aria-label="Parcourir les prix, flèches gauche et droite" aria-valuemin={1} aria-valuemax={m} aria-valuenow={i + 1}
      aria-valuetext={`${day(st)} : ${row.map((x) => `${multi ? `${x.name} ` : ""}${eur(x.p)}${x.note ? `, ${x.note}` : ""}`).join(" ; ")}`}
      onPointerDown={pick} onPointerMove={pick} onPointerLeave={(e) => { if (e.pointerType === "mouse") setAt(null); }} onPointerCancel={() => setAt(null)} onFocus={() => { if (Date.now() - tape.current > 800) setAt((v) => v ?? m - 1); }} onBlur={() => setAt(null)} onKeyDown={key}>
      <svg viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
        <defs><linearGradient id="qc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={moi.c} stopOpacity=".16" /><stop offset="1" stopColor={moi.c} stopOpacity="0" /></linearGradient>
          <clipPath id="qc-clip"><rect x={P.l - 8} y={P.t - 10} width={R - P.l + 16} height={B - P.t + 10} /></clipPath></defs>
        {band && <rect className="qc-band" x={P.l} y={bandTop} width={R - P.l} height={bandH} />}
        {ticks(y0, y1, w < 520 ? 3 : 4).map((v) => <g key={v}><line className="qc-grid" x1={P.l} x2={R} y1={Y(v)} y2={Y(v)} /><text x={P.l - (w < 520 ? 6 : 10)} y={Y(v) + 5} textAnchor="end">{short(v)}</text></g>)}
        <line className="qc-base" x1={P.l} x2={R} y1={B} y2={B} />
        {xl.map((l, k) => <text key={k} x={X(l.t)} y={H - 10} textAnchor={k === 0 ? "start" : k === xl.length - 1 ? "end" : "middle"}>{l.s}</text>)}
        <g clipPath="url(#qc-clip)"><g>
          {!multi && <path d={area} fill="url(#qc-fill)" />}
          {lines.map((x) => <path key={x.id} className="qc-shop" stroke={x.c} d={x.pt.map((q, k) => (k && !x.pt[k - 1].a ? `H${X(q.t)}V${Y(q.p)}` : `M${X(q.t)},${Y(q.p)}`)).join("") + `H${X(x.end)}`} />)}{lines.map((x) => x.pt.some((q) => q.a) && <path key={x.id} className="qc-shop old" stroke={x.c} d={x.pt.map((q, k) => (k && x.pt[k - 1].a ? `M${X(x.pt[k - 1].t)},${Y(x.pt[k - 1].p)}L${X(q.t)},${Y(q.p)}` : "")).join("")} />)}<path className="qc-dash" stroke={moi.c} d={dash.join("")} /><path className="qc-vide" stroke={moi.c} d={vide.join("")} /><path className="qc-line" stroke={moi.c} d={solid.join("")} />
          {history.map((h, k) => (h.a || n < 40 || k === n - 1) && <Repere key={k} x={X(ts[k])} y={Y(h.p)} f={moi.f} c={moi.c} r={h.a ? 4 : 4.5} vide={!!h.a || !h.s} />)}
          {lines.map((x) => <g key={x.id}>{x.pt.length < 25 && x.pt.map((q) => <Repere key={q.t} x={X(q.t)} y={Y(q.p)} f={x.f} c={x.c} r={4.5} vide={!!q.a} />)}<Repere x={X(x.end)} y={Y(x.now)} f={x.f} c={x.c} r={5.5} vide={!x.stock && !x.store} /></g>)}
        </g></g>
        {best && <g className="qc-low"><line x1={bx} x2={bx} y1={by} y2={B} /><circle cx={bx} cy={by} r={8} /><rect x={bxl} y={by + 13} width={bw} height={25} rx={12.5} /><text x={bxl + bw / 2} y={by + 30} textAnchor="middle">{bl}</text></g>}
        {marks.map((m) => <g key={m.k}>{m.k === "Moy." && <line className="qc-avg" x1={P.l} x2={R} y1={m.y} y2={m.y} />}
          <path className="qc-lead" d={`M${R + 4},${m.y}L${R + 14},${m.ly}`} />{m.c && <Repere x={R + 20} y={m.ly} f={m.f} c={m.c} r={4.5} />}<text className={m.k === "Moy." ? "" : "qc-strong"} x={R + (m.c ? 30 : 18)} y={m.ly + 5}>{m.c && w < 520 ? short(m.v) : `${m.k} ${exact(m.v)}`}</text></g>)}
        {at !== null && <><line className="qc-cross" x1={sx} x2={sx} y1={P.t} y2={B} />{!multi && <line className="qc-cross" x1={P.l} x2={R} y1={sy} y2={sy} />}{multi ? row.map((x) => <Repere key={x.name} cl="qc-focus" x={sx} y={Y(x.p)} f={x.f} c={x.c} r={7} />) : sel && <Repere cl="qc-focus" x={sx} y={sy} f={moi.f} c={moi.c} r={7} vide={!!sel.a} />}</>}
      </svg>
      {at !== null && <div className="qc-tip" aria-hidden="true" style={{ width: tipW, transform: `translate(${Math.round(sx + 14 + tipW > w ? Math.max(0, sx - 14 - tipW) : sx + 14)}px, ${Math.round(sy > H / 2 ? Math.max(0, sy - tipH) : sy + 14)}px)` }}>
        {multi ? <><span>{day(st)}</span>{row.map((x) => <span key={x.name} className="qc-row"><Puce f={x.f} c={x.c} />{x.name}<b>{eur(x.p)}</b>{x.note && <small>{x.note}</small>}</span>)}</>
          : sel && <><b>{eur(sel.p)}</b><span>{day(st)}</span>
            {i > 0 && <span>{sel.p < view[0].p ? "▼" : sel.p > view[0].p ? "▲" : "="} {pct((sel.p / view[0].p - 1) * 100)}{w < 520 ? "" : " sur la période"}</span>}
            {sel.a && <span>○ Ancien prix</span>}{!sel.s && <span>Indisponible</span>}</>}</div>}
    </div>
    {/* Plusieurs magasins : légende et chiffres dans le même tableau, du moins cher au plus cher. */}
    {multi && <table className="qc-comp"><caption className="sr">Prix par magasin sur la période affichée</caption><thead><tr><th scope="col">Magasin</th><th scope="col">Dernier prix</th><th scope="col">Plus bas</th><th scope="col">Plus haut</th></tr></thead>
      <tbody>{[{ name: merchant, ...moi, v: now.p, t: ts[n - 1], n: now.s ? "" : "indisponible", l: view.map((h) => h.p) }, ...lines.map((x) => ({ name: x.name, c: x.c, f: x.f, v: x.now, t: x.end, n: x.stock ? "" : x.store ? "selon le magasin" : "indisponible", l: [...x.pt.filter((q) => q.t >= from).map((q) => q.p), x.now] }))].sort((a, b) => Number(a.n === "indisponible") - Number(b.n === "indisponible") || a.v - b.v).map((x) =>
        <tr key={x.name} className={x.n === "indisponible" ? "nul" : undefined}><th scope="row"><span><Puce f={x.f} c={x.c} />{x.name}</span></th><td><b>{eur(x.v)}</b><small>{x.n || fmt(x.t, { day: "numeric", month: "short" })}</small></td><td>{eur(Math.min(...x.l))}</td><td>{eur(Math.max(...x.l))}</td></tr>)}</tbody></table>}
    {(history.some((h) => h.a) || shops.some((x) => x.pts.some((q) => q[2])) || band) && <ul className="qc-legend">
      {(history.some((h) => h.a) || shops.some((x) => x.pts.some((q) => q[2]))) && <li><i className="arch" />Ancien prix</li>}
      {band && <li><i className="band" />Tiers le plus bas des prix relevés : jusqu’à {exact(third)}</li>}
    </ul>}
    <figcaption className="sr">{merchant}, du {day(view[0].d)} au {day(now.d)} : {view.length} prix, entre {eur(lo)} et {eur(hi)}, moyenne {eur(avg)}. Prix actuel {eur((ailleurs ?? now).p)}{ailleurs ? ` chez ${ailleurs.name}` : ""}.{lines.map((x) => ` ${x.name} : ${eur(x.now)} le ${day(x.d)}.`).join("")}</figcaption>
    <details className="acc"><summary>Voir tous les prix</summary><div className="qc-table" tabIndex={0} role="group" aria-label="Tous les prix"><table><thead><tr><th scope="col">Date</th><th scope="col">Prix</th>{multi && <th scope="col">Magasin</th>}<th scope="col">Type</th></tr></thead>
      <tbody>{table.map((h, k) => <tr key={k}><td>{day(h.d)}</td><td>{eur(h.p)}</td>{multi && <td>{h.name}</td>}<td>{h.k}</td></tr>)}</tbody></table></div></details>
  </figure>);
}
