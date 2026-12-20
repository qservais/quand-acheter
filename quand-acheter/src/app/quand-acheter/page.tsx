import Icon from "@/components/Icon";
import { rayons } from "@/components/Menu";
import { page as share } from "@/lib/share";
import { families as toutes, members } from "@/lib/families";
import { indexee } from "@/lib/indexee";
import { LANGUE } from "@/lib/langue";
import { sansRepere } from "@/components/BlocSilos";
import { PAYS } from "@/lib/pays-site";
import { HUB } from "@/lib/apple";
import { MERE } from "@/lib/tv-silo";
// Familles ouvertes aux moteurs seulement (seuils de tous les silos, lib/indexee).
const families = toutes.filter(indexee);
import { navCategories, inStock } from "@/lib/data";
import { crumbs, itemList, ldJson, set } from "@/lib/market";
import { ADRESSE, mazout } from "@/lib/mazout";
import Ariane from "@/components/Ariane";
import { HUB as ELECTRO, hubOk } from "@/lib/silo-electro";
export const metadata = share({ title: "Quand acheter ? iPhone, PS5, TV, MacBook…", description: "Le meilleur moment pour acheter un iPhone, une PS5, une TV, un MacBook ou un Dyson en Belgique : mois favorables, prix du jour et plus bas connus.", path: "/quand-acheter/", img: "quand-acheter" });
export default function Page() {
  // Chaque rayon dans sa grande famille, comme dans le menu. Les rayons sans famille du menu restent en fin de liste.
  const vus = new Set(rayons().flatMap((g) => g.subs.flatMap((x) => x.list.map((c) => c.slug)))), reste = navCategories.filter((c) => !vus.has(c.slug) && families.some((f) => f.cat === c.slug));
  const groupes = [...rayons().map((g) => ({ name: g.name, subs: g.subs.map((x) => ({ name: x.name, list: x.list.map((c) => navCategories.find((n) => n.slug === c.slug)).filter((c) => !!c) })) })), ...(reste.length ? [{ name: "Autres rayons", subs: [{ name: "", list: reste }] }] : [])];
  const rayon = (c: (typeof navCategories)[number]) => { const fs = families.filter((f) => f.cat === c.slug); return <section key={c.slug} id={c.slug} className="topic"><h3>{c.name}</h3><div className="gl">
      <a href={`/meilleur-moment-pour-acheter/${c.slug}/`}><span><b>Quand acheter {c.one} ?</b><small>{c.why}</small></span></a>
      {fs.map((f) => { const m = members(f), im = (m.find((p) => p.image && inStock(p)) ?? m.find((p) => p.image))?.image; return <a key={f.slug} href={`/quand-acheter/${f.slug}/`}>{im && <img src={im} srcSet={set(im)} sizes="84px" alt="" width={84} height={84} loading="lazy" />}<span><b>Quand acheter {f.one} ?</b><small>{sansRepere(f.answer)}</small></span></a>; })}</div></section>; };

  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Quand acheter"]), itemList("Quand acheter", families.map((f) => [`Quand acheter ${f.one} ?`, `/quand-acheter/${f.slug}/`]))]) }} /><Ariane l={[]} /><h1 className="h-ic"><Icon id="quand" className="ic-xl" /><span>Quand acheter quoi ?</span></h1>
    <p className="lead">Pour chaque rayon et chaque modèle suivi : les mois où les prix baissent, le prix du jour et le plus bas connu. Choisissez un rayon.</p>
    {/* Silos « quand acheter » (docs/seo/2026-12-17-silos-quand-acheter.md) : leurs mères en tête. */}
    {LANGUE === "fr" && <div className="gl two"><a href={MERE}><span><b>Quand acheter une TV{"\u00a0"}?</b><small>Verdict du jour, cycle des nouvelles gammes et prix par taille d’écran.</small></span></a>
      {PAYS === "BE" && <a href={HUB}><span><b>Quand acheter un produit Apple{"\u00a0"}?</b><small>iPhone, Mac, iPad : calendrier des sorties et prix du jour, gamme par gamme.</small></span></a>}</div>}
    {LANGUE === "fr" && PAYS === "BE" && hubOk() && <div className="gl two"><a href={ELECTRO}><span><b>Quand acheter son électroménager{"\u00a0"}?</b><small>Les bons mois et les prix relevés, rayon par rayon, marque par marque.</small></span></a></div>}
    {mazout() && <div className="gl two mz-lien"><a href={ADRESSE}><span><b>Quand acheter du mazout{"\u00a0"}?</b><small>Le prix maximum officiel du jour, situé dans l’année écoulée.</small></span></a></div>}
    <nav aria-label="Quand acheter, par rayon" className="uv uv-big">
      <div className="uv-r" role="radiogroup" aria-label="Rayons">{groupes.map((g, i) => <label key={g.name}><input type="radio" name="rayon-quand" defaultChecked={i === 0} />{g.name}</label>)}</div>
      <div className="uv-p">{groupes.map((g) => <section key={g.name} aria-label={g.name}><h2 className="uv-h">{g.name}</h2>{g.subs.map((s) => <div key={s.name} className="uv-t">{g.subs.length > 1 && <p className="uv-tn">{s.name}</p>}{s.list.map(rayon)}</div>)}</section>)}</div>
    </nav>
  </>);
}
