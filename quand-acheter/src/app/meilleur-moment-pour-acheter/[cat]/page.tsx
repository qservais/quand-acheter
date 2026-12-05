import Facts from "@/components/Facts";
import { page as share } from "@/lib/share";
import type { Metadata } from "next";
import { SITE_URL } from "../../../../config/site.mjs";
import { kind } from "@/lib/collections";
import { duels } from "@/lib/versus";
import Icon from "@/components/Icon";
import Sort from "@/components/Sort";
import { notFound } from "next/navigation";
import Remind from "@/components/Remind";
import ProductCard from "@/components/ProductCard";
import { chefs } from "@/lib/variantes";
import { AU_KILO, kiloDe, rangKilo, reperes, tags, unite } from "@/lib/kilo";
import { families } from "@/lib/families";
import { GUIDES } from "@/lib/guides";
import { periods, questions, seen } from "@/lib/when";
import { crumbs, date, ldJson, set } from "@/lib/market";
import { inStock, categories, navCategories, category, byCategory, withVerdict, MONTHS, rond, groups, meta } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return categories.map((c) => ({ cat: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const c = category((await params).cat); if (!c) return {};
  if (AU_KILO.has(c.slug)) { const k = moinsCher(c.slug), n = byCategory(c.slug).filter(inStock).length;
    return share({ title: `${c.name} : prix au kilo et meilleur moment pour acheter`, description: `${c.name} : le prix au kilo de ${n} produits en stock, relevé chaque jour en Belgique.${k ? ` Le moins cher : ${k}.` : ""} Meilleurs mois : ${c.bestMonths.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1")}.`, path: `/meilleur-moment-pour-acheter/${c.slug}/`, img: `rayon-${c.slug}` }); }
  return share({ title: `Quand acheter ${c.one} ? Meilleur moment pour acheter en ${new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear()}`,
    description: (() => { const st = byCategory(c.slug).map(withVerdict).filter(inStock), min = st.length ? Math.min(...st.map((p) => p.v.current)) : 0, bas = st.filter((p) => p.v.tone === "good").length, d = meta().lastRun;
      return `Meilleur moment pour acheter ${c.one} : ${c.bestMonths.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1")}.${min && d ? ` Prix du ${new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" })} dès ${rond(min)}${bas ? `, ${bas} modèles au plus bas` : ""}.` : ""} Baisses déjà vues et prochaines dates.`; })(),
    path: `/meilleur-moment-pour-acheter/${c.slug}/`, img: `rayon-${c.slug}` });
}
// Le meilleur prix au kilo du rayon, en stock.
function moinsCher(slug: string) { const l = byCategory(slug).map(kiloDe).filter((x) => !!x && x.stock && x.w.u === "kg").sort((a, b) => a!.k - b!.k); return l[0] ? `${l[0].k.toLocaleString("fr-BE", { style: "currency", currency: "EUR" })}/${unite(l[0].w)}` : ""; }
export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const c = category((await params).cat); if (!c) notFound();
  const ps = byCategory(c.slug).map(withVerdict);
  const order = { good: 0, ok: 1, wait: 2, none: 3 } as const;
  const kilo = AU_KILO.has(c.slug);
  ps.sort(kilo ? (a, b) => rangKilo(a) - rangKilo(b) : (a, b) => Number(inStock(b)) - Number(inStock(a)) || order[a.v.tone] - order[b.v.tone]);
  const cartes = kilo ? chefs(ps, rangKilo) : chefs(ps), here = ps.filter(inStock), prices = here.map((p) => p.v.current).sort((a, b) => a - b), day = ps.map((p) => p.lastSeen).sort().at(-1)!;
  // Filtres du rayon : seulement ceux qui trient vraiment (au moins trois modèles).
  const faces = kilo ? reperes(c.slug).map((r) => ({ id: r.id, nom: r.nom, opts: r.opts.filter((o) => cartes.filter((p) => tags(c.slug, p.name).split(" ").includes(`${r.id}:${o.v}`)).length >= 3).map(({ v, l }) => ({ v, l })) })).filter((r) => r.opts.length > 1) : [];
  const when = periods(c), drops = seen(ps), faq = day ? questions(c, ps, day) : [];
  return (<>
    {kilo ? <><h1 className="h-ic"><Icon id={c.slug} className="ic-xl" /><span>{c.name} : le moins cher au kilo</span></h1>
      <p className="lead kg-lead">Le prix au kilo de {here.length} produits en stock, recalculé chaque jour, pour comparer les petits et les grands formats, une marque et une autre.{moinsCher(c.slug) && <> Le moins cher aujourd’hui : <b>{moinsCher(c.slug)}</b>.</>}</p></>
    : <h1 className="h-ic"><Icon id={c.slug} className="ic-xl" /><span>Quand acheter {c.one} ?</span></h1>}
    <p className="cat-s"><span><small>Meilleurs mois</small> {c.bestMonths.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1")}</span>{c.bestMonths.includes(new Date().getMonth() + 1) && <em>Ce mois-ci</em>}<a href="#quand">Pourquoi{"\u00a0"}?</a></p>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Produits", "/produits/"], [c.name]), { "@context": "https://schema.org", "@type": "FAQPage", dateModified: day, mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }, { "@context": "https://schema.org", "@type": "ItemList", name: c.name, numberOfItems: Math.min(240, cartes.length), itemListElement: cartes.slice(0, 240).map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/produit/${p.slug}/` })) }]) }} />
    {ps.length ? <div className="rayon-w"><Sort id="rayon" kilo={kilo} reperes={faces} brands={[...new Set(ps.map((p) => p.brand ?? "").filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"))} /><div id="rayon" className="products edge full">{cartes.slice(0, 240).map((p, i) => <ProductCard key={p.id} p={p} lead={i < 2} data modele kilo={kilo} />)}</div><div id="rayon-plus" />{cartes.length > 240 && <p className="all"><a className="btn" href={`/produits/?q=${encodeURIComponent(c.one.replace(/^une? /, ""))}`}>Chercher parmi les {ps.length} produits</a></p>}</div> : <p className="muted">Les premiers produits arrivent avec le prochain relevé.</p>}
    <section id="quand" className="cat-q"><h2>Quel est le meilleur moment pour acheter {c.one}{"\u00a0"}?</h2>
      <p className="lead">Les meilleurs mois pour acheter des {c.name.toLowerCase()} sont en général {c.bestMonths.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1")}. {c.why.replace(/ ([:;?!])/g, "\u00a0$1")}</p>
      <ol className="when" aria-label="Les bons moments">{when.map((w) => <li key={w.month} className={w.on ? "now" : undefined}><Icon id={w.icon} /><small>{w.month}{w.on && ", ce mois-ci"}</small><b>{w.title}</b><span>{w.text}</span></li>)}</ol>
      {here.length > 2 && <Facts items={[{ l: "En stock", v: here.length }, { l: "Prix", v: <>{rond(prices[0])} à {rond(prices.at(-1)!)}</> }, { l: "La moitié à moins de", v: rond(prices[Math.floor(prices.length / 2)]) }, { l: "Prix du", v: <time dateTime={day}>{date(day)}</time> }]} />}
      {navCategories.some((x) => x.slug === c.slug) && <Remind id={`rayon-${c.slug}`} months={c.bestMonths} />}
    </section>
    {families.some((x) => x.cat === c.slug) && <><h2>Par modèle</h2><div className="chips">{families.filter((x) => x.cat === c.slug).map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>Quand acheter {x.one}</a>)}</div></>}
    {kind("budget").some((x) => x.cat === c.slug) && <><h2>Par budget</h2><div className="chips">{kind("budget").filter((x) => x.cat === c.slug).map((x) => <a key={x.slug} href={x.path}>{x.short}</a>)}</div></>}
    {duels().some((d) => d.a.cat === c.slug) && <><h2>Comparer</h2><div className="chips">{duels().filter((d) => d.a.cat === c.slug).slice(0, 14).map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}</div></>}
    {GUIDES.some((g) => g.cat === c.slug) && <><h2>Bien choisir</h2><div className="gl">{GUIDES.filter((g) => g.cat === c.slug).map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}><span><b>{g.title}</b><small>{g.description}</small></span></a>)}</div></>}
    {drops.length >= 3 && <section><h2>Les baisses déjà vues</h2><div className="dv-wrap" tabIndex={0} role="group" aria-label="Baisses déjà vues"><table className="dv"><thead><tr><th scope="col">Modèle</th><th scope="col">Plus haut connu</th><th scope="col">Aujourd’hui</th><th scope="col">Écart</th></tr></thead><tbody>{drops.map((x) => <tr key={x.p.id}><th scope="row"><a href={`/produit/${x.p.slug}/`}>{x.p.name}</a></th><td>{rond(x.hi)} <small>{x.hd}</small></td><td>{rond(x.now)}</td><td><b>−{Math.round(x.off * 100)} %</b></td></tr>)}</tbody></table></div></section>}
    {faq.length > 0 && <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?$/, "\u00a0?")}</summary><p>{x.a}</p></details>)}</section>}
    <h2>Les mois les plus favorables</h2>
    <ol className="year">{MONTHS.map((m, i) => { const on = c.bestMonths.includes(i + 1), now = new Date().getMonth() === i; return <li key={m} className={`${on ? "best" : ""}${now ? " now" : ""}`}><span>{m[0].toUpperCase() + m.slice(1)}</span>{on && <small>favorable</small>}{now && !on && <small>ce mois-ci</small>}</li>; })}</ol>
    <h2>Autres rayons</h2>
    <nav className="rail" aria-label="Autres catégories">{(groups.find((g) => g.list.some((y) => y.slug === c.slug))?.list ?? navCategories).map((x) => { const f = byCategory(x.slug).find((p) => p.image && !/apple tv|shield/i.test(p.name)); return <a key={x.slug} href={`/meilleur-moment-pour-acheter/${x.slug}/`} aria-current={x.slug === c.slug ? "page" : undefined}>{f?.image && <i><img src={f.image} srcSet={set(f.image)} sizes="132px" alt="" width={132} height={132} loading="lazy" /></i>}<span>{x.name}</span></a>; })}</nav>
  </>);
}
