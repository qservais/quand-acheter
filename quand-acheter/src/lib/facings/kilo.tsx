import { titreQuand } from "@/lib/titres";
import { byCategory, eur, inStock, MONTHS } from "@/lib/data";
import { best } from "@/lib/offers";
import { AU_KILO, format, kiloDe, poids, rangKilo, reperes, unite } from "@/lib/kilo";
import type { Facing } from "./types";
// Rayons animaux : on compare au poids.
const moinsCher = (slug: string) => { const l = byCategory(slug).map(kiloDe).filter((x) => !!x && x.stock && x.w.u === "kg").sort((a, b) => a!.k - b!.k); return l[0] ? `${eur(l[0].k)}/${unite(l[0].w)}` : ""; };
const mois = (l: number[]) => l.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
export const kilo: Facing = {
  id: "kilo",
  cats: [...AU_KILO],
  h1: (c) => `${c.name} : le moins cher au kilo`,
  lead: (c, ps) => { const k = moinsCher(c.slug); return <>Le prix au kilo de {ps.filter(inStock).length} produits en stock, recalculé chaque jour, pour comparer les petits et les grands formats, une marque et une autre.{k && <> Le moins cher aujourd’hui : <b>{k}</b>.</>}</>; },
  meta: (c) => { const k = moinsCher(c.slug), n = byCategory(c.slug).filter(inStock).length;
    return { title: titreQuand(c, "Prix au kilo"), description: `Meilleurs mois pour acheter ${c.one} : ${mois(c.bestMonths)}. Le prix au kilo de ${n} produits en stock, relevé chaque jour en Belgique.${k ? ` Le moins cher : ${k}.` : ""}` }; },
  rang: rangKilo,
  tri: "Prix au kilo",
  reperes: (cat) => reperes(cat).map((r) => ({ ...r, opts: r.opts.map((o) => ({ v: o.v, l: o.l, t: (n: string) => o.t(n, poids(n)) })) })),
  carte: (p, g) => { const k = kiloDe(p); if (!k) return null; const bo = best(p);
    return { note: "formats", prix: <b className="kg">{g && <small className="des">dès </small>}{eur(k.k)}<small>/{unite(k.w)}</small></b>, sous: <span className="sac">{eur(k.prix)} les {format(k.w)}{!bo.own && bo.stock && <> chez {bo.name}</>}</span> }; },
  fiche: (p) => { const kg = kiloDe(p); return kg && <p className="pp-kg">Soit <b>{eur(kg.k)}/{unite(kg.w)}</b> pour {format(kg.w)}{!kg.stock && ", au dernier prix relevé"}</p>; },
};
