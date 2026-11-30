import Facts from "@/components/Facts";
import { page as share } from "@/lib/share";
import type { Metadata } from "next";
import { SITE_URL } from "../../../../config/site.mjs";
import { kind } from "@/lib/collections";
import { duels } from "@/lib/versus";
import Sort from "@/components/Sort";
import { notFound } from "next/navigation";
import Remind from "@/components/Remind";
import ProductCard from "@/components/ProductCard";
import { families } from "@/lib/families";
import { GUIDES } from "@/lib/guides";
import { crumbs, date, ldJson, set } from "@/lib/market";
import { inStock, categories, navCategories, category, byCategory, withVerdict, MONTHS, rond, groups } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return categories.map((c) => ({ cat: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const c = category((await params).cat); if (!c) return {};
  return share({ title: `Quand acheter ${c.one} ? Meilleur moment ${new Date().getFullYear()}`,
    description: `Le meilleur moment pour acheter ${c.one} au meilleur prix en Belgique : mois favorables, prix du jour et historique, produit par produit.`,
    path: `/meilleur-moment-pour-acheter/${c.slug}/`, img: `rayon-${c.slug}` });
}
export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const c = category((await params).cat); if (!c) notFound();
  const ps = byCategory(c.slug).map(withVerdict);
  const order = { good: 0, ok: 1, wait: 2, none: 3 } as const;
  ps.sort((a, b) => Number(inStock(b)) - Number(inStock(a)) || order[a.v.tone] - order[b.v.tone]);
  const here = ps.filter(inStock), prices = here.map((p) => p.v.current).sort((a, b) => a - b), day = ps.map((p) => p.lastSeen).sort().at(-1)!;
  return (<>
    <h1>Quand acheter {c.one} ?</h1>
    <p className="lead">Les meilleurs mois pour acheter des {c.name.toLowerCase()} sont en général {c.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}. {c.why.replace(/ ([:;?!])/g, "\u00a0$1")}</p>
    {here.length > 2 && <Facts items={[{ l: "En stock", v: here.length }, { l: "Prix", v: <>{rond(prices[0])} à {rond(prices.at(-1)!)}</> }, { l: "La moitié à moins de", v: rond(prices[Math.floor(prices.length / 2)]) }, { l: "Prix du", v: <time dateTime={day}>{date(day)}</time> }]} />}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Produits", "/produits/"], [c.name]), { "@context": "https://schema.org", "@type": "ItemList", name: c.name, numberOfItems: Math.min(240, ps.length), itemListElement: ps.slice(0, 240).map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/produit/${p.slug}/` })) }]) }} />
    {navCategories.some((x) => x.slug === c.slug) && <Remind id={`rayon-${c.slug}`} months={c.bestMonths} />}
    <nav className="rail" aria-label="Autres catégories">{(groups.find((g) => g.list.some((y) => y.slug === c.slug))?.list ?? navCategories).map((x) => { const f = byCategory(x.slug).find((p) => p.image && !/apple tv|shield/i.test(p.name)); return <a key={x.slug} href={`/meilleur-moment-pour-acheter/${x.slug}/`} aria-current={x.slug === c.slug ? "page" : undefined}>{f?.image && <i><img src={f.image} srcSet={set(f.image)} sizes="132px" alt="" width={132} height={132} loading="lazy" /></i>}<span>{x.name}</span></a>; })}</nav>
    {ps.length ? <><Sort id="rayon" brands={[...new Set(ps.map((p) => p.brand ?? "").filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"))} /><div id="rayon" className="products edge full">{ps.slice(0, 240).map((p, i) => <ProductCard key={p.id} p={p} lead={i < 2} data />)}</div>{ps.length > 240 && <p className="all"><a className="btn" href={`/produits/?q=${encodeURIComponent(c.one.replace(/^une? /, ""))}`}>Chercher parmi les {ps.length} produits</a></p>}</> : <p className="muted">Les premiers produits arrivent avec le prochain relevé.</p>}
    {families.some((x) => x.cat === c.slug) && <><h2>Par modèle</h2><div className="chips">{families.filter((x) => x.cat === c.slug).map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>Quand acheter {x.one}</a>)}</div></>}
    {kind("budget").some((x) => x.cat === c.slug) && <><h2>Par budget</h2><div className="chips">{kind("budget").filter((x) => x.cat === c.slug).map((x) => <a key={x.slug} href={x.path}>{x.short}</a>)}</div></>}
    {duels().some((d) => d.a.cat === c.slug) && <><h2>Comparer</h2><div className="chips">{duels().filter((d) => d.a.cat === c.slug).slice(0, 14).map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}</div></>}
    {GUIDES.some((g) => g.cat === c.slug) && <><h2>Bien choisir</h2><div className="gl">{GUIDES.filter((g) => g.cat === c.slug).map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}><span><b>{g.title}</b><small>{g.description}</small></span></a>)}</div></>}
    <h2>Les mois les plus favorables</h2>
    <ol className="year">{MONTHS.map((m, i) => { const on = c.bestMonths.includes(i + 1), now = new Date().getMonth() === i; return <li key={m} className={`${on ? "best" : ""}${now ? " now" : ""}`}><span>{m[0].toUpperCase() + m.slice(1)}</span>{on && <small>favorable</small>}{now && !on && <small>ce mois-ci</small>}</li>; })}</ol>
  </>);
}
