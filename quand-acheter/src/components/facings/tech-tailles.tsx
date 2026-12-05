import type { CSSProperties } from "react";
import { eur, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import { cm, fmt, pouces, tranche, TRANCHES } from "@/lib/facings/tech/lire";
// Gabarit des tailles : une silhouette par tranche, dessinée à l'échelle de la plus grande diagonale en stock, avec son premier prix.
// Rendu serveur, sans script. Largeur et hauteur réelles d'un écran : diagonale × proportion.
const dims = (d: number, ar: number) => { const k = Math.sqrt(1 + ar * ar); return { w: (d * ar) / k, h: d / k }; };
const bornes = (l: number[], f: (n: number) => string) => { const a = Math.min(...l), b = Math.max(...l); return a === b ? f(a) : `${f(a)}–${f(b)}`; };
export default function TechTailles({ cat, ps }: { cat: string; ps: Product[] }) {
  const lignes = (TRANCHES[cat] ?? []).map((t) => {
    const l = ps.filter((p) => best(p).stock && tranche(cat, pouces(p.name, cat)) === t); if (!l.length) return null;
    const d = l.map((p) => pouces(p.name, cat)!), top = l.toSorted((a, b) => best(a).price - best(b).price)[0];
    return { t, n: l.length, d, prix: best(top).price, slug: top.slug, ...dims(Math.max(...d), t.ar) };
  }).filter((x) => !!x);
  if (lignes.length < 2) return null;
  const W = Math.max(...lignes.map((x) => x.w)), H = Math.max(...lignes.map((x) => x.h)), portable = cat === "ordinateurs-portables", tv = cat === "televiseurs";
  return (<figure className={`tc-gab${portable ? " pc" : tv ? " tv" : cat === "tablettes" ? " tab" : ""}`} aria-labelledby="tc-gab-t">
    <figcaption id="tc-gab-t" className="tc-t">Premier prix par taille d’écran <small>silhouettes à l’échelle</small></figcaption>
    <ol style={{ "--n": lignes.length, "--hmax": (H / W).toFixed(3) } as CSSProperties}>
      {lignes.map((x) => { const pouce = bornes(x.d, (n) => fmt(n)), cms = bornes(x.d, (n) => String(cm(n)));
        return <li key={x.t.v}><a href={`/produit/${x.slug}/`} aria-label={`${pouce} pouces, ${x.n} en stock, dès ${eur(x.prix)}`}>
          <span className="tc-sil" aria-hidden="true"><i style={{ width: `${((x.w / W) * 90).toFixed(1)}%`, aspectRatio: `${x.t.ar}` }} /></span>
          <b>{pouce}″</b><small className="tc-cm">{cms} cm</small><span className="tc-px"><small>dès</small> {eur(x.prix)}</span><small>{x.n} en stock</small>
        </a></li>; })}
    </ol>
  </figure>);
}
