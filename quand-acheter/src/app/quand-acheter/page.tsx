import Icon from "@/components/Icon";
import { page as share } from "@/lib/share";
import { families, members } from "@/lib/families";
import { navCategories, inStock } from "@/lib/data";
import { crumbs, itemList, ldJson, set } from "@/lib/market";
export const metadata = share({ title: "Quand acheter ? iPhone, PS5, TV, MacBook…", description: "Le meilleur moment pour acheter un iPhone, une PS5, une TV, un MacBook ou un Dyson en Belgique : mois favorables, prix du jour et plus bas connus.", path: "/quand-acheter/", img: "quand-acheter" });
export default function Page() {
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Quand acheter"]), itemList("Quand acheter", families.map((f) => [`Quand acheter ${f.one} ?`, `/quand-acheter/${f.slug}/`]))]) }} /><h1 className="h-ic"><Icon id="quand" className="ic-xl" /><span>Quand acheter quoi ?</span></h1>
    {navCategories.map((c) => { const fs = families.filter((f) => f.cat === c.slug); return <section key={c.slug} className="topic"><h2>{c.name}</h2><div className="gl">
      <a href={`/meilleur-moment-pour-acheter/${c.slug}/`}><span><b>Quand acheter {c.one} ?</b><small>{c.why}</small></span></a>
      {fs.map((f) => { const m = members(f), im = (m.find((p) => p.image && inStock(p)) ?? m.find((p) => p.image))?.image; return <a key={f.slug} href={`/quand-acheter/${f.slug}/`}>{im && <img src={im} srcSet={set(im)} sizes="84px" alt="" width={84} height={84} loading="lazy" />}<span><b>Quand acheter {f.one} ?</b><small>{f.answer}</small></span></a>; })}</div></section>; })}</>);
}
