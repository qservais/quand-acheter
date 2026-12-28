import Arrows from "@/components/Arrows";
import { page as share } from "@/lib/share";
import Filter from "@/components/Filter";
import { souvent } from "@/lib/souvent";
import { best } from "@/lib/offers";
import { chefs } from "@/lib/variantes";
import ProductCard from "@/components/ProductCard";
import { categories, byCategory, live, navCategories, partenaire, withVerdict } from "@/lib/data";
import { populaire } from "@/lib/populaires";
export const metadata = share({ title: "Historique des prix en Belgique : tous les produits", description: "Historique des prix des smartphones, consoles, téléviseurs, ordinateurs, électroménager et meubles, relevés chaque jour en Belgique.", path: "/produits/", img: "produits" });
// Un aperçu par rayon : quatre cartes (une rangée à l’ordinateur, deux au téléphone), un modèle par carte, en stock et au plus bas d’abord.
// Le reste est dans la recherche et les pages de rayon, liées sous chaque aperçu : à 12 cartes par rayon, la page faisait 144 000 px de haut au téléphone.
const rank = { good: 0, ok: 1, none: 2, wait: 3 };
function pick(slug: string) { return chefs(byCategory(slug).map(withVerdict).sort((a, b) => Number(best(b).stock) - Number(best(a).stock) || Number(partenaire(b.merchant)) - Number(partenaire(a.merchant)) || rank[a.v.tone] - rank[b.v.tone])).slice(0, 4); }
// Recherche sans résultat : quelques pistes légères plutôt que tout le catalogue (les grands rayons, puis au plus 12 produits :
// les plus regardés de la semaine, complétés par la première carte des plus grands rayons).
function Vide() {
  const grands = navCategories.toSorted((a, b) => byCategory(b.slug).length - byCategory(a.slug).length), vus = new Set<string>();
  const pop = [...chefs(live().filter(populaire).map(withVerdict).filter((p) => best(p).stock)), ...grands.map((c) => pick(c.slug)[0]).filter(Boolean)].filter((p) => !vus.has(p.id) && vus.add(p.id)).slice(0, 12);
  return (<><section className="lot lot-full" aria-labelledby="vide-r"><h2 id="vide-r">Parcourir un rayon</h2><div className="chips">{grands.slice(0, 10).map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</div></section>
    <section className="lot lot-full" aria-labelledby="vide-p"><h2 id="vide-p">Produits populaires</h2><div className="products edge full">{pop.map((p) => <ProductCard type key={p.id} p={p} modele />)}</div></section></>);
}
// Recherche dans l'adresse (?q=…) : le catalogue complet ne doit pas s'afficher puis disparaître (décalage de mise en page de 0,8 à 1440 px).
// Ce script, lu avant le catalogue, le masque dès le premier affichage (html[data-q], pages.css) ; Filter retire l'attribut quand les résultats sont là.
// Sans JavaScript, rien n'est masqué ; si l'appli ne démarre pas, tout réapparaît au bout de 8 s.
const ATTENTE = '(function(){try{var q=new URLSearchParams(location.search).get("q");if(q&&q.trim()){var d=document.documentElement;d.setAttribute("data-q","");setTimeout(function(){d.removeAttribute("data-q")},8000)}}catch(e){}})()';
// Aperçu en cartes pour les rayons les plus fournis seulement (dans l'ordre du catalogue) ; tous les rayons, avec leur nombre de produits, sont listés à la fin.
// Avec un aperçu pour chacun des 140 rayons et plus, la page faisait 130 000 px de haut au téléphone, quel que soit le nombre de cartes par rayon.
const APERCUS = 24;
export default function Page() {
  const grands = new Set(categories.toSorted((a, b) => byCategory(b.slug).length - byCategory(a.slug).length).slice(0, APERCUS).map((c) => c.slug)), vus = categories.filter((c) => grands.has(c.slug));
  return (<><h1>Tous les produits</h1><script dangerouslySetInnerHTML={{ __html: ATTENTE }} /><Filter total={live().length} vide={<Vide />} souvent={souvent()} /><div className="jump-bar"><nav className="jump" aria-label="Aller à une catégorie">{vus.map((c) => <a key={c.slug} href={`#${c.slug}`}>{c.name}</a>)}<a href="#rayons">Tous les rayons</a></nav><Arrows of=".jump" label="Faire défiler les catégories" /></div>
    <div id="liste">{vus.map((c) => <section key={c.slug} id={c.slug} className="lot lot-full"><h2>{c.name}</h2><div className="products edge full">{pick(c.slug).map((p) => <ProductCard key={p.id} p={p} modele />)}</div><a className="more" href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Voir les {byCategory(c.slug).length.toLocaleString("fr-BE")} produits</a></section>)}
      <section id="rayons" className="lot lot-full"><h2>Tous les rayons</h2><div className="chips">{categories.toSorted((a, b) => a.name.localeCompare(b.name, "fr")).map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name} <small>{byCategory(c.slug).length.toLocaleString("fr-BE")}</small></a>)}</div></section></div></>);
}
