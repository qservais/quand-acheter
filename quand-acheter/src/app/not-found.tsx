import ProductCard from "@/components/ProductCard";
import { live, inStock, navCategories, withVerdict } from "@/lib/data";
// Pas de balise robots ici : Next ajoute déjà « noindex » à la page 404, une seconde balise ferait doublon.
export const metadata = { title: "Page introuvable" };
export default function NotFound() {
  const picks = navCategories.map((c) => live().find((p) => p.category === c.slug && p.image && inStock(p))).filter((p) => !!p).slice(0, 4);
  return (<><section className="lost"><h1>Page introuvable</h1><p className="lead">Le produit n’est peut-être plus suivi, ou l’adresse a changé.</p>
    <p className="lost-go"><a className="btn" href="/produits/">Tous les produits</a><a className="btn alt" href="/ajouter/">Faire suivre un produit</a><a className="btn alt" href="/">Accueil</a></p></section>
    <section><h2>À voir</h2><div className="products">{picks.map((p) => <ProductCard type key={p.id} p={withVerdict(p)} />)}</div></section></>);
}
