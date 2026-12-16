import { eur } from "@/lib/data";
import type { Remise } from "@/lib/soldes";
// Courbe d'un vrai produit suivi (60 derniers jours relevés) et la ligne de son plus bas des 30 jours précédents : la référence légale d'une réduction.
// SVG rendu au serveur, sans JavaScript ; le détail complet est sur la fiche du produit (PriceChart).
const W = 640, H = 220, M = { g: 8, d: 8, h: 26, b: 28 };
export default function Courbe30({ r, titre }: { r: Remise; titre: string }) {
  const fin = Date.parse(r.p.history.at(-1)!.d), pts = r.p.history.filter((h) => Date.parse(h.d) >= fin - 60 * 864e5);
  const t0 = Date.parse(pts[0].d), ps = pts.map((h) => h.p), lo = Math.min(...ps, r.bas) * 0.97, hi = Math.max(...ps, r.bas) * 1.03;
  const x = (d: string) => M.g + ((Date.parse(d) - t0) / Math.max(fin - t0, 864e5)) * (W - M.g - M.d), y = (p: number) => M.h + (1 - (p - lo) / (hi - lo)) * (H - M.h - M.b);
  // Paliers : le prix reste le même jusqu'au relevé suivant.
  const d = pts.map((h, i) => `${i ? `H${x(h.d).toFixed(1)}V` : `M${x(h.d).toFixed(1)} `}${y(h.p).toFixed(1)}`).join("");
  const x30 = x(r.depuis), sous = r.off >= 0.01, cur = pts.at(-1)!;
  return (<figure className="courbe30"><figcaption><b>{titre}</b> <a href={`/produit/${r.p.slug}/`}>{r.p.name}</a></figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Prix de ${r.p.name} : ${eur(r.prix)} aujourd’hui, plus bas des 30 jours précédents ${eur(r.bas)}`}>
      <rect x={x30} y={M.h} width={Math.max(x(cur.d) - x30, 1)} height={H - M.h - M.b} className="c30-zone" />
      <line x1={x30} x2={x(cur.d)} y1={y(r.bas)} y2={y(r.bas)} className="c30-bas" />
      <path d={d} className="c30-prix" /><circle cx={x(cur.d)} cy={y(cur.p)} r="6" className={sous ? "c30-ok" : "c30-non"} />
      <text x={x30 + 6} y={y(r.bas) - 8} className="c30-t">Plus bas des 30 jours : {eur(r.bas)}</text>
      <text x={W - M.d} y={H - 8} textAnchor="end" className="c30-t">Aujourd’hui : {eur(r.prix)}</text>
      <text x={M.g} y={H - 8} className="c30-t">{new Date(pts[0].d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" })}</text></svg>
    <p className="stat">{sous ? `${Math.round(r.off * 100)} % sous son plus bas des 30 jours précédents : une vraie baisse.` : r.off > -0.005 ? "Au niveau de son plus bas des 30 jours précédents : pas de baisse, pas de hausse." : `${Math.round(-r.off * 100)} % au-dessus de son plus bas des 30 jours précédents : une « réduction » calculée sur un prix plus haut serait trompeuse.`}</p></figure>);
}
