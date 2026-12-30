import { rond } from "@/lib/data";
// Repères de prix d'une petite courbe SVG : le plus haut et le plus bas de la période, une ligne fine et le montant à gauche.
export default function AxePrix({ ps, y, g, w }: { ps: number[]; y: (p: number) => number; g: number; w: number }) {
  const lo = Math.min(...ps), hi = Math.max(...ps);
  return <>{(hi / lo - 1 < 0.01 ? [hi] : [hi, lo]).map((p) => <g key={p}><line x1={g} x2={w} y1={y(p)} y2={y(p)} className="c30-g" /><text x={g - 10} y={y(p)} dy=".35em" textAnchor="end" className="c30-t">{rond(p)}</text></g>)}</>;
}
