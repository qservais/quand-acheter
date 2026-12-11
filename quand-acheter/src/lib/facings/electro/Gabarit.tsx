import type { CSSProperties, ReactNode } from "react";
import { eur } from "@/lib/data";
import type { Case, Dessin } from "./rayons";
// Silhouettes d'appareils vues de face (la taque vue de dessus), tracées en centimètres : une même échelle pour tout le rayon.
// Le trait garde la même épaisseur quel que soit l'agrandissement (vector-effect).
const T = { vectorEffect: "non-scaling-stroke" } as const;
const poignee = (x: number, y1: number, y2: number) => <line {...T} x1={x} y1={y1} x2={x} y2={y2} className="elg-p" />;
function traits(d: Dessin, w: number, h: number, r = 20): ReactNode {
  const caisse = <rect {...T} x={0} y={0} width={w} height={h} rx={2.5} />;
  switch (d) {
    case "frigo": return <>{caisse}{poignee(w - 6, 8, Math.min(34, h * 0.3))}</>;
    case "combi": { const s = h * 0.64; return <>{caisse}<line {...T} x1={0} y1={s} x2={w} y2={s} />{poignee(w - 6, s - 30, s - 7)}{poignee(w - 6, s + 7, s + 26)}</>; }
    case "us": return <>{caisse}<line {...T} x1={w / 2} y1={0} x2={w / 2} y2={h} />{poignee(w / 2 - 5, 45, 105)}{poignee(w / 2 + 5, 45, 105)}<rect {...T} x={w / 4 - 9} y={40} width={16} height={26} rx={1.5} /></>;
    case "bahut": return <>{caisse}<line {...T} x1={0} y1={12} x2={w} y2={12} /><line {...T} x1={w / 2 - 10} y1={17} x2={w / 2 + 10} y2={17} className="elg-p" /></>;
    case "lv": return <>{caisse}<line {...T} x1={0} y1={h > 60 ? 11 : 9} x2={w} y2={h > 60 ? 11 : 9} /><line {...T} x1={w * 0.3} y1={h > 60 ? 16 : 13} x2={w * 0.7} y2={h > 60 ? 16 : 13} className="elg-p" /></>;
    case "ll": return <>{caisse}<line {...T} x1={0} y1={12} x2={w} y2={12} /><circle {...T} cx={w - 10} cy={6} r={3} /><circle {...T} cx={w / 2} cy={12 + (h - 12) * 0.48} r={r} /><circle {...T} cx={w / 2} cy={12 + (h - 12) * 0.48} r={r * 0.72} className="elg-f" /></>;
    case "tl": return <>{caisse}<line {...T} x1={0} y1={12} x2={w} y2={12} /><circle {...T} cx={w - 9} cy={6} r={3} /><line {...T} x1={w * 0.2} y1={20} x2={w * 0.8} y2={20} className="elg-p" /></>;
    case "four": return <>{caisse}<line {...T} x1={0} y1={10} x2={w} y2={10} /><line {...T} x1={10} y1={15} x2={w - 10} y2={15} className="elg-p" /><rect {...T} x={8} y={20} width={w - 16} height={h - 28} rx={2} className="elg-f" /></>;
    case "taque": { // centres arrondis au dixième : pas de 16.200000000000003 répété dans chaque carte
      const n = w >= 86 ? 5 : w >= 77 ? 5 : 4, z = n === 5 ? [[w * 0.2, 15, 9], [w * 0.2, 37, 9], [w / 2, 26, 12], [w * 0.8, 15, 9], [w * 0.8, 37, 9]] : [[w * 0.27, 15, 9], [w * 0.27, 37, 10], [w * 0.73, 15, 10], [w * 0.73, 37, 9]];
      return <>{caisse}{z.map(([cx, cy, rr], i) => <circle key={i} {...T} cx={Math.round(cx * 10) / 10} cy={cy} r={rr} className="elg-f" />)}</>;
    }
    case "hotte": { const c = Math.min(26, w * 0.4); return <><rect {...T} x={(w - c) / 2} y={0} width={c} height={h - 16} /><path {...T} d={`M${w * 0.12} ${h - 16}H${w * 0.88}L${w} ${h - 3}V${h}H0V${h - 3}Z`} /></>; }
    case "cuisiniere": {
      const deux = w >= 96, f = deux ? [[7, w * 0.58 - 10], [w * 0.58 + 3, w - 7]] : [[7, w - 7]];
      return <>{caisse}<line {...T} x1={0} y1={4} x2={w} y2={4} /><line {...T} x1={0} y1={15} x2={w} y2={15} />{f.map(([a, b], i) => <rect key={i} {...T} x={a} y={24} width={b - a} height={h - 34} rx={2} className="elg-f" />)}</>;
    }
    case "mo": return <>{caisse}<rect {...T} x={4} y={4} width={w * 0.66} height={h - 8} rx={1.5} className="elg-f" /><line {...T} x1={w * 0.76} y1={0} x2={w * 0.76} y2={h} /></>;
    case "niche": return <><rect {...T} x={-5} y={-5} width={w + 10} height={h + 10} className="elg-n" />{caisse}<rect {...T} x={4} y={4} width={w * 0.68} height={h - 8} rx={1.5} className="elg-f" /><line {...T} x1={w * 0.78} y1={0} x2={w * 0.78} y2={h} /></>;
    case "cave": { const l = []; for (let y = 22; y < h - 8; y += 13) l.push(<line key={y} {...T} x1={6} y1={y} x2={w - 6} y2={y} className="elg-f" />); return <>{caisse}<rect {...T} x={4} y={8} width={w - 8} height={h - 12} rx={1.5} />{l}</>; }
  }
}
// Une silhouette à l'échelle : la taille affichée suit --k (pixels par centimètre), réglé dans la feuille de style.
export function Silhouette({ c, cote }: { c: Case; cote?: boolean }) {
  const m = c.d === "niche" ? 6 : 1, H = c.h + (cote ? 12 : 0);
  return <svg className="elg-s" viewBox={`${-m} ${-m} ${c.w + 2 * m} ${H + 2 * m}`} style={{ "--w": c.w + 2 * m, "--h": H + 2 * m } as CSSProperties} aria-hidden="true" focusable="false">
    {traits(c.d, c.w, c.h, c.r)}
    {cote && <g className="elg-c"><line {...T} x1={0} y1={c.h + 8} x2={c.w} y2={c.h + 8} /><line {...T} x1={0} y1={c.h + 5} x2={0} y2={c.h + 11} /><line {...T} x1={c.w} y1={c.h + 5} x2={c.w} y2={c.h + 11} /></g>}
  </svg>;
}
// Petite silhouette de la pastille, sur la photo de la carte.
export const Picto = ({ c }: { c: Case }) => <svg className="elg-pi" viewBox={`-2 -2 ${c.w + 4} ${c.h + 4}`} aria-hidden="true" focusable="false">{traits(c.d, c.w, c.h, c.r)}</svg>;
// Le bloc du haut : les gabarits du rayon côte à côte, avec ce qu'ils coûtent aujourd'hui.
export function Gabarits({ nom, cote, l }: { nom: string; cote: boolean; l: { c: Case; s: { n: number; min: number; med: number } }[] }) {
  const hmax = Math.max(...l.map((x) => x.c.h + (cote ? 12 : 0))) + 2;
  return <figure className="elg" style={{ "--hm": hmax } as CSSProperties}>
    <figcaption><b>{nom} : ce que coûte chaque gabarit</b><span>Silhouettes à la même échelle, prix des modèles en stock aujourd’hui.</span></figcaption>
    <ol>{l.map(({ c, s }, i) => <li key={c.v} style={{ "--i": i } as CSSProperties}>
      <div className="elg-d"><Silhouette c={c} cote={cote} /></div>
      <b className="elg-l">{c.l}</b>
      <span>{s.n} en stock</span>
      <span>dès <b>{eur(s.min)}</b></span>
      <span className="elg-m">la moitié sous {eur(s.med)}</span>
    </li>)}</ol>
  </figure>;
}
