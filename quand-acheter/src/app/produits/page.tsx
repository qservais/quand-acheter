import Arrows from "@/components/Arrows";
import { page as share } from "@/lib/share";
import Filter from "@/components/Filter";
import { best } from "@/lib/offers";
import { chefs } from "@/lib/variantes";
import ProductCard from "@/components/ProductCard";
import { categories, byCategory, live, partenaire, withVerdict } from "@/lib/data";
export const metadata = share({ title: "Historique des prix en Belgique : tous les produits", description: "Historique des prix des smartphones, consoles, téléviseurs, ordinateurs, électroménager et meubles, relevés chaque jour en Belgique.", path: "/produits/", img: "produits" });
// Un aperçu par rayon : un modèle par carte, en stock et au plus bas d’abord. Le reste est dans la recherche et les pages de rayon.
const rank = { good: 0, ok: 1, none: 2, wait: 3 };
function pick(slug: string) { return chefs(byCategory(slug).map(withVerdict).sort((a, b) => Number(best(b).stock) - Number(best(a).stock) || Number(partenaire(b.merchant)) - Number(partenaire(a.merchant)) || rank[a.v.tone] - rank[b.v.tone])).slice(0, 12); }
export default function Page() {
  return (<><h1>Tous les produits</h1><Filter total={live().length} /><div className="jump-bar"><nav className="jump" aria-label="Aller à une catégorie">{categories.map((c) => <a key={c.slug} href={`#${c.slug}`}>{c.name}</a>)}</nav><Arrows of=".jump" label="Faire défiler les catégories" /></div>
    <div id="liste">{categories.map((c) => <section key={c.slug} id={c.slug} className="lot lot-full"><h2>{c.name}</h2><div className="products edge full">{pick(c.slug).map((p) => <ProductCard key={p.id} p={p} modele />)}</div><a className="more" href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Voir les {byCategory(c.slug).length} produits</a></section>)}</div></>);
}
