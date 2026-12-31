import Icon from "@/components/Icon";
import Arrows from "@/components/Arrows";
import { page as share } from "@/lib/share";
import { GUIDES, TOPICS, FEATURED } from "@/lib/guides";
import { guideOk } from "@/lib/guides-silos";
import { live, inStock } from "@/lib/data";
import { crumbs, itemList, ldJson, set } from "@/lib/market";
import Ariane from "@/components/Ariane";
export const metadata = share({ title: "Guides d’achat high-tech en Belgique", description: "Téléviseurs, smartphones, ordinateurs, maison, promotions et droits : les guides pour acheter au bon prix en Belgique.", path: "/guides/", img: "guides" });
const id = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-");
export default function Page() {
  const vues = new Set<string>(); /* une photo différente par guide : le premier produit du rayon revenait sur cinq cartes de suite */
  const photo = (c?: string | null) => { if (!c) return null; const l = live().filter((p) => p.category === c && p.image && inStock(p)); const im = (l.find((p) => !vues.has(p.image!)) ?? l[0])?.image ?? null; if (im) vues.add(im); return im; };
  // Guides ouverts aux moteurs seulement (lib/guides-silos, guideOk) : un guide hors index ne reçoit pas de lien.
  const top = FEATURED.filter(guideOk).slice(0, 3), ouverts = GUIDES.filter(guideOk);
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Guides"]), itemList("Guides d’achat", ouverts.map((g) => [g.title, `/guides/${g.slug}/`]))]) }} /><Ariane l={[]} /><h1 className="h-ic"><Icon id="guides" className="ic-xl" /><span>Guides d’achat</span></h1>
    <p className="lead">{`${ouverts.length} guides pour choisir et payer le bon prix, avec les prix du jour de chaque rayon.`}</p>
    <div className="jump-bar"><nav className="jump" aria-label="Thèmes">{TOPICS.map((t) => <a key={t} href={`#${id(t)}`}>{t}</a>)}</nav><Arrows of=".jump" label="Faire défiler les thèmes" /></div>
    <div className="guides lead3">{top.map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}><h2>{g.title}</h2><p>{g.description}</p></a>)}</div>
    {TOPICS.map((t) => <section key={t} id={id(t)} className="topic"><h2>{t}</h2><div className="gl">{GUIDES.filter((g) => g.topic === t && guideOk(g)).map((g) => { const im = photo(g.cat); return <a key={g.slug} href={`/guides/${g.slug}/`}>{im ? <img src={im} srcSet={set(im)} sizes="84px" alt="" width={84} height={84} loading="lazy" /> : null}<span><b>{g.title}</b><small>{g.description}</small></span></a>; })}</div></section>)}</>);
}
