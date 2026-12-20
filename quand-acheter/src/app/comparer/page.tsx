import Icon from "@/components/Icon";
import Arrows from "@/components/Arrows";
import DuelCard from "@/components/DuelCard";
import Versus from "@/components/Versus";
import { categories } from "@/lib/data";
import { best } from "@/lib/offers";
import { all } from "@/lib/models";
import { duels, ready } from "@/lib/versus";
import { crumbs, itemList, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import Ariane from "@/components/Ariane";
export const metadata = share({ title: "Comparer deux modèles : lequel acheter ?", description: "iPhone, Galaxy, Pixel, Apple Watch, iPad : choisissez deux modèles et comparez leur prix du jour et leur plus bas connu.", path: "/comparer/", img: "comparer" });
// Les plus récents d'abord : le numéro de fiche suit la date de sortie.
const age = (id: string) => (id.startsWith("coolblue-") ? Number(id.slice(9)) : 0);
export default function Page() {
  const l = duels().toSorted((x, y) => Number(ready(y)) - Number(ready(x)) || Math.max(...y.a.list.map((p) => age(p.id))) - Math.max(...x.a.list.map((p) => age(p.id))));
  const cats = categories.map((c) => ({ c, list: l.filter((d) => d.a.cat === c.slug) })).filter((x) => x.list.length);
  const pick = categories.map((c) => ({ slug: c.slug, name: c.name, list: all().filter((m) => m.cat === c.slug && m.on && m.lead.image).toSorted((x, y) => Math.max(...y.list.map((p) => age(p.id))) - Math.max(...x.list.map((p) => age(p.id)))).map((m) => ({ n: m.full, s: m.list[0].slug, i: m.lead.image!, p: m.min, l: m.low, ld: m.lowDate, k: m.list.filter((p) => best(p).stock).length, m: best(m.list[0]).name })).filter((m, i, t) => t.findIndex((x) => x.n === m.n) === i) })).filter((x) => x.list.length > 1);
  // Au départ : le premier duel de smartphones en stock.
  const s0 = l.find((d) => d.a.cat === "smartphones" && /iphone/i.test(d.a.full) && ready(d)) ?? l.find(ready) ?? l[0], k0 = pick.find((x) => x.slug === s0.a.cat) ?? pick[0], at = (n: string, or: number) => { const i = k0.list.findIndex((m) => m.n === n); return i < 0 ? or : i; };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Comparer"]), itemList("Comparer deux modèles", l.map((d) => [`${d.a.full} ou ${d.b.full}`, `/comparer/${d.slug}/`]))]) }} />
    <Ariane l={[]} /><h1 className="h-ic"><Icon id="comparer" className="ic-xl" /><span>Comparer deux modèles</span></h1>
    <Versus start={[k0.slug, at(s0.a.full, 0), at(s0.b.full, 1)]} cats={pick} pages={Object.fromEntries(l.map((d) => [`${d.a.full}|${d.b.full}`, d.slug]))} />
    <div className="jump-bar"><nav className="jump" aria-label="Aller à un rayon">{cats.map(({ c }) => <a key={c.slug} href={`#${c.slug}`}>{c.name}</a>)}</nav><Arrows of=".jump" label="Faire défiler les rayons" /></div>
    {cats.map(({ c, list }) => <section key={c.slug} id={c.slug} className="topic"><h2 className="h2-ic"><Icon id={c.slug} /><span>{c.name}</span></h2><div className="dcs">{list.slice(0, 6).map((d) => <DuelCard key={d.slug} d={d} />)}</div>
      {/* Au-delà de six duels, la suite du rayon est repliée : tous les liens restent dans la page (la liste complète faisait 60 000 px de haut au téléphone). */}
      {list.length > 6 && <details className="plus-d"><summary>{`Voir les ${list.length - 6} autres comparatifs`}</summary><div className="dcs">{list.slice(6).map((d) => <DuelCard key={d.slug} d={d} />)}</div></details>}</section>)}
  </>);
}
