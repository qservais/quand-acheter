import { MONTHS, type Category } from "@/lib/data";
import { angle, type Moment } from "@/lib/facings/saison/moment";
// Roue de l'année : les douze mois en anneau, les meilleurs mois du rayon en rouge, l'aiguille sur aujourd'hui
// et, hors saison, l'arc d'attente jusqu'au prochain mois favorable. SVG rendu côté serveur, sans script.
const R1 = 60, R2 = 96, RL = 78, RA = 52;
const pt = (a: number, r: number) => { const t = ((a - 90) * Math.PI) / 180; return [Math.round(r * Math.cos(t) * 100) / 100, Math.round(r * Math.sin(t) * 100) / 100]; };
const secteur = (a: number, b: number) => { const [x1, y1] = pt(a, R2), [x2, y2] = pt(b, R2), [x3, y3] = pt(b, R1), [x4, y4] = pt(a, R1);
  return `M${x1} ${y1}A${R2} ${R2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${R1} ${R1} 0 0 0 ${x4} ${y4}Z`; };
const arc = (a: number, b: number, r: number) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r); return `M${x1} ${y1}A${r} ${r} 0 ${(b - a + 360) % 360 > 180 ? 1 : 0} 1 ${x2} ${y2}`; };
export const liste = (l: number[]) => l.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
export default function SaisonRoue({ c, m, label }: { c: Category; m: Moment; label: string }) {
  const a = angle(m.mois, m.jour, m.dansLeMois), fin = m.on ? null : angle(m.prochain);
  return (
    <svg className="sz-roue" viewBox="-104 -104 208 208" role="img" aria-label={label}>
      {MONTHS.map((x, i) => { const on = c.bestMonths.includes(i + 1), [lx, ly] = pt(i * 30 + 15, RL);
        return <g key={x} className={`${on ? "on" : ""}${i + 1 === m.mois ? " now" : ""}`.trim() || undefined}>
          <path d={secteur(i * 30 + 1.2, i * 30 + 28.8)} /><text x={lx} y={ly} dy="0.35em" textAnchor="middle">{x[0].toUpperCase()}</text></g>; })}
      {fin !== null && <path className="sz-att" d={arc(a, fin, RA)} />}
      <g className="sz-aig" style={{ "--a": `${a}deg` } as React.CSSProperties}><line x1="0" y1={-R1 + 6} x2="0" y2={-R2 - 6} /><circle cx="0" cy={-R2 - 6} r="4.5" /></g>
      {m.on ? <text className="sz-c on" textAnchor="middle"><tspan x="0" y="-4">C’est</tspan><tspan x="0" y="18">le moment</tspan></text>
        : <text className="sz-c" textAnchor="middle"><tspan className="sz-n" x="0" y="4">{m.jours} j</tspan><tspan x="0" y="24">{MONTHS[m.prochain - 1]}</tspan></text>}
    </svg>);
}
