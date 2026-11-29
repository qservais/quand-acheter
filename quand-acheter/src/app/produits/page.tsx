import Filter from "@/components/Filter";
import ProductCard from "@/components/ProductCard";
import { categories, byCategory, withVerdict } from "@/lib/data";
export const metadata = { title: "Tous les produits et leurs prix", description: "Prix du jour des smartphones, consoles, téléviseurs, ordinateurs et écouteurs suivis en Belgique.", alternates: { canonical: "/produits/" } };
export default function Page() {
  return (<><h1>Tous les produits</h1><Filter />
    <div id="liste">{categories.map((c) => <section key={c.slug} id={c.slug}><h2>{c.name}</h2><div className="products edge full">{byCategory(c.slug).map(withVerdict).map((p) => <ProductCard key={p.id} p={p} />)}</div></section>)}</div></>);
}
