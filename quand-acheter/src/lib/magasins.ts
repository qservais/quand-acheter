// Une page par magasin (/magasin/coolblue/…) : les produits qu'il a en stock, ceux où il est le moins cher et ses vraies promos.
// Tout vient des prix relevés chaque jour (fiches et offres) : un magasin sans prix chez nous n'a pas de page.
import { MERCHANTS } from "../../config/merchants.mjs";
import { live, withVerdict } from "./data";
import { murie } from "./murie";
import { offers, type Offer } from "./offers";
import { off, order, slugify, type Item } from "./collections";
export type Magasin = { slug: string; name: string; path: string; items: Item[]; moins: Item[]; baisses: Item[]; prix: (p: Item) => Offer; ok: boolean };
// Nom affiché quand celui de la configuration ne suit pas l'usage (« bol », pas « Bol »).
const NOM: Record<string, string> = { bol: "bol" };
// En dessous, la page serait trop maigre pour être proposée à Google (elle reste en ligne, non indexée).
const MIN = 20;
let cache: Magasin[] | null = null;
export const magasins = (): Magasin[] => cache ??= (() => {
  // Deux identifiants pour une même enseigne (Zooplus et sa boutique néerlandaise) : une seule page.
  const groupes = new Map<string, { name: string; ids: Set<string> }>();
  for (const m of MERCHANTS as { id: string; name: string; disabled?: boolean }[]) {
    if (m.disabled) continue; const slug = slugify(m.name), g = groupes.get(slug) ?? { name: NOM[m.id] ?? m.name, ids: new Set<string>() }; g.ids.add(m.id); groupes.set(slug, g);
  }
  const ps = live().map(withVerdict), out: Magasin[] = [];
  for (const [slug, g] of groupes) {
    const chez = new Map<Item, Offer>();
    for (const p of ps) { const o = offers(p).find((x) => x.stock && g.ids.has(x.id)); if (o) chez.set(p, o); }
    if (!chez.size) continue;
    const prix = (p: Item) => chez.get(p)!;
    // Le moins cher : son prix est le plus bas des offres en stock (à égalité, il compte aussi).
    const estMoins = (p: Item) => { const l = offers(p).filter((o) => o.stock); return l.length > 1 && prix(p).price <= l[0].price + 0.005; };
    // Vraie promo chez lui : le meilleur prix du produit est le sien et il est sous le prix habituel.
    const estBaisse = (p: Item) => g.ids.has(offers(p)[0]?.id ?? "") && off(p) >= 0.05;
    const tous = [...chez.keys()];
    const items = tous.toSorted((a, b) => Number(estBaisse(b)) - Number(estBaisse(a)) || Number(estMoins(b)) - Number(estMoins(a)) || order(a, b));
    out.push({ slug, name: g.name, path: `/magasin/${slug}/`, items, moins: tous.filter(estMoins), baisses: tous.filter(estBaisse).sort((a, b) => off(b) - off(a)), prix, ok: tous.filter(murie).length >= MIN });
  }
  return out.sort((a, b) => b.items.length - a.items.length);
})();
export const magasin = (slug: string) => magasins().find((m) => m.slug === slug);
