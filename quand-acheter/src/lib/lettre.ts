import { live, inStock, withVerdict, groupe as familleDe, groups, meta, type Product } from "./data";
import { uniques } from "./variantes";
import { photos } from "./photos";
import { brief } from "./title";
import { offers } from "./offers";
// Lettre de la semaine : par univers, les produits dont le prix a le plus baissé en 7 jours, en stock.
export const slugUnivers = (n: string) => n.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const universLettre = () => groups.map((g) => ({ slug: slugUnivers(g.name), nom: g.name }));
const JOUR = 864e5;
export function lettre(n = 6) {
  const fin = Date.parse(meta().lastRun ?? new Date().toISOString()), debut = fin - 7 * JOUR;
  // Référence : le prix le plus haut de la semaine écoulée (celui d'il y a 7 jours compris).
  const l = live().filter((p) => p.image && inStock(p)).flatMap((p) => {
    const h = p.history.filter((x) => !x.a), cur = h.at(-1)!, ilya = h.findLast((x) => Date.parse(x.d) <= debut);
    const semaine = h.filter((x) => Date.parse(x.d) > debut && x !== cur).map((x) => x.p), ref = Math.max(ilya?.p ?? 0, ...semaine);
    // Plus de 70 % : presque toujours un prix de référence erroné chez le marchand, pas une vraie baisse.
    if (!ilya || !(ref > 0) || cur.p > ref * 0.95 || ref - cur.p < 3 || cur.p < ref * 0.3) return [];
    return [{ p: withVerdict(p), avant: ref, prix: cur.p, baisse: 1 - cur.p / ref }];
  }).sort((a, b) => b.baisse - a.baisse);
  const gardes = new Set(uniques(l.map((x) => x.p as Product)).map((p) => p.id));
  return universLettre().map((u) => ({ ...u, items: l.filter((x) => gardes.has(x.p.id) && familleDe(x.p.category) && slugUnivers(familleDe(x.p.category)!) === u.slug).slice(0, n)
    .map((x) => ({ nom: brief(x.p.name, 60), slug: x.p.slug, image: photos(x.p)[0], prix: x.prix, avant: x.avant, baisse: Math.round(x.baisse * 100), plusBas: x.prix <= x.p.v.minAll, chez: offers(x.p).find((o) => o.stock)?.name ?? null })) }));
}
