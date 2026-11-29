import { page as share } from "@/lib/share";
import { searchPages } from "@/lib/pages";
import Filter from "@/components/Filter";
import ProductCard from "@/components/ProductCard";
import { categories, byCategory, withVerdict } from "@/lib/data";
export const metadata = share({ title: "Tous les produits et leurs prix", description: "Prix du jour des smartphones, consoles, téléviseurs, ordinateurs et écouteurs suivis en Belgique.", path: "/produits/", img: "produits" });
export default function Page() {
  return (<><h1>Tous les produits</h1><Filter pages={searchPages} /><nav className="jump" aria-label="Aller à une catégorie">{categories.map((c) => <a key={c.slug} href={`#${c.slug}`}>{c.name}</a>)}</nav>
    <div id="liste">{categories.map((c) => <section key={c.slug} id={c.slug}><h2>{c.name}</h2><div className="products edge full">{byCategory(c.slug).map(withVerdict).map((p) => <ProductCard key={p.id} p={p} />)}</div>{byCategory(c.slug).length > 6 && <a className="more" href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Voir les {byCategory(c.slug).length} produits</a>}</section>)}</div></>);
}
