import { tranches } from "@/lib/tranches";
import { pasChers } from "@/lib/pas-cher";
import { crumbs, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
export const metadata = share({ title: "Quel modèle choisir pour votre budget ? Sélections par fourchette de prix", description: "Machine à café entre 100 et 300 €, téléviseur entre 500 et 800 €, smartphone entre 200 et 400 €… Pour chaque budget, les modèles en stock en Belgique et notre choix du jour, d’après les prix relevés.", path: "/meilleur/", img: "meilleurs" });
export default function Page() {
  // Par rayon : le pas cher d'abord (quand il est indexable), puis les fourchettes.
  const l = tranches().filter((t) => t.ok), pc = pasChers().filter((x) => x.ok), rayons = [...new Map([...pc, ...l].map((t) => [t.cat, t.c])).values()].sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Par budget"])]) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a></nav>
    <h1>Quel modèle choisir pour votre budget ?</h1>
    <p className="lead">Pour chaque rayon et chaque fourchette de prix, les modèles en stock aujourd’hui en Belgique, le moins cher et la meilleure affaire du jour, d’après les prix relevés chez les marchands. « Pas cher » : le classement du tiers le moins cher de chaque rayon.</p>
    {rayons.map((c) => <section key={c.slug}><h2>{c.name}</h2><div className="chips">{[...pc, ...l].filter((t) => t.cat === c.slug).map((t) => <a key={t.slug} href={t.path}>{t.short}</a>)}</div></section>)}
  </>);
}
