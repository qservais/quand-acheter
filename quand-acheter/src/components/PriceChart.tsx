import type { Point } from "@/lib/data";
// Graphique SVG statique (aucune dépendance, rendu serveur, indexable).
export default function PriceChart({ history }: { history: Point[] }) {
  const W = 720, H = 260, P = { l: 56, r: 16, t: 16, b: 32 };
  if (history.length < 2) return <p className="muted">Le graphique apparaîtra après le deuxième relevé.</p>;
  const xs = history.map((h) => new Date(h.d).getTime()), ys = history.map((h) => h.p);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const pad = (Math.max(...ys) - Math.min(...ys)) * 0.15 || Math.max(...ys) * 0.05;
  const [y0, y1] = [Math.min(...ys) - pad, Math.max(...ys) + pad];
  const X = (t: number) => P.l + ((t - x0) / (x1 - x0 || 1)) * (W - P.l - P.r);
  const Y = (v: number) => P.t + (1 - (v - y0) / (y1 - y0)) * (H - P.t - P.b);
  // ligne en escalier : un prix reste valable jusqu'au relevé suivant
  let d = ""; history.forEach((h, i) => { const x = X(xs[i]), y = Y(h.p); d += i ? `H${x}V${y}` : `M${x},${y}`; });
  const min = Math.min(...ys), ticks = [y0 + (y1 - y0) * 0.1, (y0 + y1) / 2, y1 - (y1 - y0) * 0.1];
  const fmt = (t: number) => new Date(t).toLocaleDateString("fr-BE", { day: "numeric", month: "short" });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Historique du prix">
      {ticks.map((v) => (<g key={v}><line x1={P.l} x2={W - P.r} y1={Y(v)} y2={Y(v)} className="grid" />
        <text x={P.l - 8} y={Y(v) + 4} textAnchor="end" className="axis">{Math.round(v)} €</text></g>))}
      <line x1={P.l} x2={W - P.r} y1={Y(min)} y2={Y(min)} className="minline" />
      <text x={W - P.r} y={Y(min) - 6} textAnchor="end" className="axis accent">plus bas {min} €</text>
      <path d={d} className="line" />
      <circle cx={X(xs.at(-1)!)} cy={Y(ys.at(-1)!)} r={4} className="dot" />
      <text x={P.l} y={H - 8} className="axis">{fmt(x0)}</text>
      <text x={W - P.r} y={H - 8} textAnchor="end" className="axis">{fmt(x1)}</text>
    </svg>
  );
}
