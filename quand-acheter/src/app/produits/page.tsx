import Arrows from "@/components/Arrows";
import { page as share } from "@/lib/share";
import Filter from "@/components/Filter";
import { best } from "@/lib/offers";
import { split } from "@/lib/title";
import ProductCard from "@/components/ProductCard";
import { categories, byCategory, live, withVerdict } from "@/lib/data";
export const metadata = share({ title: "Tous les produits et leurs prix", description: "Prix du jour des smartphones, consoles, téléviseurs, ordinateurs et écouteurs suivis en Belgique.", path: "/produits/", img: "produits" });
// Un aperçu par rayon : un modèle par carte, en stock et au plus bas d’abord. Le reste est dans la recherche et les pages de rayon.
const rank = { good: 0, ok: 1, none: 2, wait: 3 };
function pick(slug: string) { const seen = new Set<string>(); return byCategory(slug).map(withVerdict).sort((a, b) => Number(best(b).stock) - Number(best(a).stock) || rank[a.v.tone] - rank[b.v.tone]).filter((p) => { const k = split(p.name).base; return !seen.has(k) && !!seen.add(k); }).slice(0, 12); }
export default function Page() {
  return (<><h1>Tous les produits</h1><Filter total={live().length} /><div className="jump-bar"><nav className="jump" aria-label="Aller à une catégorie">{categories.map((c) => <a key={c.slug} href={`#${c.slug}`}>{c.name}</a>)}</nav><Arrows of=".jump" label="Faire défiler les catégories" /></div>
    <div id="liste">{categories.map((c) => <section key={c.slug} id={c.slug}><h2>{c.name}</h2><div className="products edge full">{pick(c.slug).map((p) => <ProductCard key={p.id} p={p} />)}</div><a className="more" href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Voir les {byCategory(c.slug).length} produits</a></section>)}</div></>);
}
