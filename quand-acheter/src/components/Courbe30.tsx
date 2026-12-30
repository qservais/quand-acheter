import AxePrix from "@/components/AxePrix";
import { eur } from "@/lib/data";
import type { Remise } from "@/lib/soldes";
import { reference } from "@/lib/soldes-silo";
// Courbe d'un vrai produit suivi (60 derniers jours relevés) et la ligne de son plus bas de la fenêtre de référence (30 jours, ou depuis le premier relevé).
// SVG rendu au serveur, sans JavaScript ; les chiffres sont dans la légende HTML (lisible sur téléphone), le détail complet sur la fiche (PriceChart).
const W = 640, H = 240, M = { g: 126, d: 12, h: 20, b: 44 };
export default function Courbe30({ r, cas }: { r: Remise; cas: "vraie" | "fausse" }) {
  const fin = Date.parse(r.p.history.at(-1)!.d), pts = r.p.history.filter((h) => Date.parse(h.d) >= fin - 60 * 864e5), cur = pts.at(-1)!;
  const t0 = Date.parse(pts[0].d), ps = pts.map((h) => h.p), lo = Math.min(...ps, r.bas) * 0.97, hi = Math.max(...ps, r.bas) * 1.03;
  const x = (d: string) => M.g + ((Date.parse(d) - t0) / Math.max(fin - t0, 864e5)) * (W - M.g - M.d), y = (p: number) => M.h + (1 - (p - lo) / (hi - lo)) * (H - M.h - M.b);
  // Paliers : le prix reste le même jusqu'au relevé suivant.
  const d = pts.map((h, i) => `${i ? `H${x(h.d).toFixed(1)}V` : `M${x(h.d).toFixed(1)} `}${y(h.p).toFixed(1)}`).join(""), x30 = x(r.depuis), ref = reference(r.depuis, cur.d);
  const court = (s: string) => new Date(s).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" });
  return (<figure className="courbe30"><figcaption><b>{cas === "vraie" ? "Une vraie baisse" : "Hausse puis baisse : la « promo » ne passe pas le test"}</b>{" "}: <a href={`/produit/${r.p.slug}/`}>{r.p.name}</a></figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Prix de ${r.p.name} : ${eur(r.prix)} aujourd’hui, ${ref} ${eur(r.bas)}`}>
      <rect x={x30} y={M.h} width={Math.max(x(cur.d) - x30, 1)} height={H - M.h - M.b} className="c30-zone" />
      <line x1={x30} x2={x(cur.d)} y1={y(r.bas)} y2={y(r.bas)} className="c30-bas" />
      <AxePrix ps={ps} y={y} g={M.g} w={W - M.d} /><path d={d} className="c30-prix" /><circle cx={x(cur.d)} cy={y(cur.p)} r="8" className={cas === "vraie" ? "c30-ok" : "c30-non"} />
      <text x={M.g} y={H - 12} className="c30-t">{court(pts[0].d)}</text><text x={W - M.d} y={H - 12} textAnchor="end" className="c30-t">{court(cur.d)}</text></svg>
    <ul className="c30-leg"><li><i className="c30-k-bas" aria-hidden="true" />Référence ({ref})&nbsp;: <b>{eur(r.bas)}</b></li><li><i className={cas === "vraie" ? "c30-k-ok" : "c30-k-non"} aria-hidden="true" />Aujourd’hui&nbsp;: <b>{eur(r.prix)}</b>, {r.off >= 0.01 ? `${Math.round(r.off * 100)} % sous la référence` : r.off > -0.005 ? "au niveau de la référence" : `${Math.round(-r.off * 100)} % au-dessus de la référence`}</li></ul></figure>);
}
