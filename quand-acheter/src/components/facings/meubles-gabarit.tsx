import type { ReactNode } from "react";
import { eur, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import { cm, cote, places, type Cote } from "@/lib/facings/meubles/cotes";
// Gabarit à l'échelle : le meuble dessiné à côté d'une référence connue (porte de 80 cm, lit de 140 × 200 cm).
// Rendu serveur, SVG sans script ; les couleurs suivent currentColor et les variables du site.
const PORTE = 80;
type Cell = [number, number, number, number];
// Places d'un canapé, vues de dessus : une case par place, la méridienne en case longue.
function cases(c: Cote): Cell[] {
  if (c.forme === "seule") return [[0, 0, 1, 2]];
  const n = Math.max(1, Math.floor(c.places ?? 0)), row = (k: number): Cell[] => Array.from({ length: k }, (_, i) => [i, 0, 1, 1]);
  if (c.forme === "meridienne") return [...row(n - 1), [n - 1, 0, 1, 2]];
  if (c.forme === "angle") { const k = n >= 5 ? 2 : 1, r = n - k; return [...row(r), ...Array.from({ length: k }, (_, i): Cell => [r - 1, i + 1, 1, 1])]; }
  if (c.forme === "u") { const r = Math.max(2, n - 2); return [[0, 1, 1, 1], ...row(r), [r - 1, 1, 1, 1]]; }
  return row(n);
}
export function Places({ c, q = 10, className }: { c: Cote; q?: number; className?: string }) {
  const l = cases(c), w = Math.max(...l.map((x) => x[0] + x[2])), h = Math.max(...l.map((x) => x[1] + x[3]));
  return <svg className={className} viewBox={`-1 -1 ${w * q + 2} ${h * q + 2}`} width={w * q + 2} height={h * q + 2} aria-hidden="true" focusable="false">
    {l.map(([x, y, a, b], i) => <rect key={i} x={x * q + 0.75} y={y * q + 0.75} width={a * q - 1.5} height={b * q - 1.5} rx={q / 5} className="mb-f" />)}
  </svg>;
}
// La puce de la carte : une échelle fixe par rayon, pour comparer d'une carte à l'autre (réduite seulement pour les très grands modèles).
export function Mini({ c }: { c: Cote }) {
  if (c.g === "canape") return <span className="mb-puce mb-puce-c"><Places c={c} q={c.forme === "seule" ? 13 : (c.places ?? 0) > 4 ? 8 : 10} /></span>;
  if (!c.l) return null;
  let body: ReactNode, W: number, H: number;
  if (c.g === "armoire") {
    const s = Math.min(0.17, 100 / (PORTE + 12 + c.l)), hm = Math.max(200, c.h ?? 0), x = 1 + (PORTE + 12) * s;
    W = x + c.l * s + 1; H = hm * s + 2; const b = H - 1;
    body = <><rect x={1} y={b - 200 * s} width={PORTE * s} height={200 * s} className="mb-ref" />
      {c.h ? <rect x={x} y={b - c.h * s} width={c.l * s} height={c.h * s} className="mb-f" /> : <rect x={x} y={b - 3} width={c.l * s} height={3} className="mb-f" />}
      <line x1={0} x2={W} y1={b} y2={b} className="mb-sol" /></>;
  } else if (c.g === "bureau") {
    const p = c.p ?? 0, s = Math.min(0.26, 100 / (PORTE + 12 + c.l)), d = PORTE * s, x = 1 + (PORTE + 12) * s;
    W = x + c.l * s + 1; H = Math.max(d, p * s) + 2; const b = H - 1;
    body = <><path d={`M1 ${b}V${b - d}A${d} ${d} 0 0 1 ${1 + d} ${b}`} className="mb-ref" />
      <rect x={x} y={b - p * s} width={c.l * s} height={p * s} className="mb-f" /></>;
  } else {
    const lg = c.p ?? 200, s = 0.19, w = Math.max(140, c.l) * s;
    W = w + 2; H = Math.max(200, lg) * s + 2; const b = H - 1, cx = W / 2;
    body = <><rect x={cx - (140 * s) / 2} y={b - 200 * s} width={140 * s} height={200 * s} className="mb-ref" />
      <rect x={cx - (c.l * s) / 2} y={b - lg * s} width={c.l * s} height={lg * s} rx={1.5} className="mb-f" /></>;
  }
  return <span className="mb-puce"><svg viewBox={`0 0 ${W.toFixed(1)} ${H.toFixed(1)}`} width={Math.round(W)} height={Math.round(H)} aria-hidden="true" focusable="false">{body}</svg></span>;
}
// Le bloc au-dessus de la liste : chaque taille du rayon, à l'échelle, avec son nombre de modèles et son prix d'entrée.
type Rang = { k: number; label: string; n: number; min: number; c: Cote };
const entree = (l: Product[]) => { const s = l.map(best).filter((o) => o.stock).map((o) => o.price); return s.length ? Math.min(...s) : 0; };
export function Gabarit({ cat, cartes }: { cat: string; cartes: Product[] }) {
  const lus = cartes.map((p) => ({ p, c: cote(p.name, cat) })).filter((x): x is { p: Product; c: Cote } => !!x.c);
  if (lus.length < 3) return null;
  const canape = lus[0].c.g === "canape", lit = lus[0].c.g === "lit";
  const cle = (c: Cote) => canape ? (c.forme === "seule" ? 99 : Math.floor(c.places ?? 0)) : lit && c.p !== 200 ? -1 : c.l ?? -1;
  const par = new Map<number, { p: Product; c: Cote }[]>(); for (const x of lus) { const k = cle(x.c); if (k > 0) par.set(k, [...(par.get(k) ?? []), x]); }
  // Les tailles courantes seulement (au plus 8) ; les autres sont comptées à part.
  const seuil = Math.max(2, Math.round(lus.length * 0.02));
  let rangs: Rang[] = [...par.entries()].filter(([, l]) => l.length >= seuil).sort((a, b) => b[1].length - a[1].length).slice(0, 8).sort((a, b) => a[0] - b[0])
    .map(([k, l]) => ({ k, n: l.length, min: entree(l.map((x) => x.p)), c: l[0].c, label: canape ? (k === 99 ? "Méridienne" : places(k)) : lit ? `${cm(k)} × 200` : `${cm(k)} cm` }));
  if (rangs.length < 2) return null;
  const autres = lus.length - rangs.reduce((t, r) => t + r.n, 0), max = canape ? 0 : Math.ceil(Math.max(...rangs.map((r) => r.k), PORTE) / 50) * 50, pas = max > 300 ? 100 : 50;
  const porte = !canape && !lit, pc = (x: number) => `${((x / max) * 100).toFixed(2)}%`;
  return <figure className={`mb-g${canape ? " mb-g-c" : ""}`}>
    <figcaption>{canape ? <>Le rayon par nombre de places, vu de dessus.</> : lit ? <>Les largeurs de couchage du rayon, à l’échelle.</> : <>Les largeurs du rayon, à l’échelle. Le pointillé marque une porte de {PORTE} cm.</>}</figcaption>
    <ol style={porte ? { ["--porte" as string]: pc(PORTE) } : undefined}>
      {porte && <li className="mb-tete" aria-hidden="true"><b /><span><em>porte {PORTE} cm</em></span><small /></li>}
      {rangs.map((r, i) => <li key={r.k} style={{ ["--i" as string]: i }}>
        <b>{r.label}</b>
        <span className="mb-bar" aria-hidden="true">{canape ? <Places c={r.c.forme === "seule" ? r.c : { g: "canape", forme: "droit", places: r.k }} q={18} /> : <i style={{ width: pc(r.k) }} />}</span>
        <small>{r.n} modèle{r.n > 1 ? "s" : ""}{r.min > 0 && <>, dès {eur(r.min)}</>}</small>
      </li>)}
      {!canape && <li className="mb-regle" aria-hidden="true"><b /><span>{Array.from({ length: max / pas + 1 }, (_, i) => <em key={i} style={{ left: pc(i * pas) }}>{i * pas}</em>)}</span><small>cm</small></li>}
    </ol>
    {autres > 0 && <p>{canape ? <>Et {autres} autre{autres > 1 ? "s" : ""} modèle{autres > 1 ? "s" : ""}, plus rare{autres > 1 ? "s" : ""}.</> : <>Et {autres} modèle{autres > 1 ? "s" : ""} dans d’autres tailles, plus rares.</>}</p>}
  </figure>;
}
