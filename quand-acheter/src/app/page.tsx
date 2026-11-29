import { Fragment } from "react";
import ProductCard from "@/components/ProductCard";
import Search from "@/components/Search";
import { live, inStock, navCategories, withVerdict, eur, MONTHS, byCategory } from "@/lib/data";
import { GUIDES } from "@/lib/guides";
import { quote } from "@/lib/market";

export const metadata = { alternates: { canonical: "/" } };
// Une seule couleur par modèle dans les carrousels.
const stem = (n: string) => n.split(" ").slice(0, 3).join(" ").toLowerCase();
export default function Home() {
  const ps = live().map(withVerdict), stock = ps.filter(inStock), m = new Date().getMonth() + 1;
  const rank = { good: 0, ok: 1, none: 2, wait: 3 };
  const drops = stock.filter((p) => quote(p).change < 0).sort((a, b) => quote(a).changePct - quote(b).changePct).slice(0, 12);
  const good = stock.filter((p) => p.v.tone === "good").slice(0, 12);
  const cats = [...navCategories].sort((a, b) => Number(b.bestMonths.includes(m)) - Number(a.bestMonths.includes(m)));
  const of = (slug: string) => byCategory(slug).filter((p) => p.image).map(withVerdict).sort((a, b) => Number(inStock(b)) - Number(inStock(a)) || rank[a.v.tone] - rank[b.v.tone] || b.v.current - a.v.current);
  // Le produit vedette : la plus forte baisse illustrée, sinon une console connue.
  const star = drops.find((p) => p.image) ?? good.find((p) => p.image) ?? stock.find((p) => p.image && /^(apple airpods pro|nintendo switch 2|playstation 5 slim)/i.test(p.name)) ?? stock.find((p) => p.image) ?? ps.find((p) => p.image);
  const tabs = [...(drops.length > 3 ? [{ id: "baisses", name: "En baisse", items: drops }] : []), ...(good.length > 3 ? [{ id: "plus-bas", name: "Au plus bas", items: good }] : []),
    ...cats.map((c) => ({ id: c.slug, name: c.name, items: of(c.slug).filter((p, i, all) => all.findIndex((x) => stem(x.name) === stem(p.name)) === i).slice(0, 10) }))].slice(0, 8);
  return (<>
    <section className="hero full">
      {star?.image && <a className="star" href={`/produit/${star.slug}/`}><img src={star.image} alt="" width={500} height={500} fetchPriority="high" /><span><span>{star.name}</span><b>{eur(star.v.current)}</b></span></a>}
      <h1><span className="sr">J’achète ou j’attends ? Prix high-tech en Belgique</span>
        {["J’ACHÈTE", "OU J’ATTENDS ?"].map((l, n) => <span key={l} className="big" aria-hidden="true">{[...l].map((x, i) => <Fragment key={i}>{x === " " ? "\u00a0" : <span style={{ "--i": n * 6 + i } as React.CSSProperties}>{x}</span>}</Fragment>)}</span>)}
      </h1>
      <Search items={ps.map((p) => ({ slug: p.slug, name: p.name, price: eur(p.v.current) }))} />
    </section>
    <section className="tabs full" aria-label="Produits par catégorie">
      {tabs.map((t, i) => <input key={t.id} className="sr" type="radio" name="rayon" id={`t-${t.id}`} defaultChecked={i === 0} />)}
      <div className="tab-head"><h2>Les prix du moment</h2><div>{tabs.map((t) => <label key={t.id} htmlFor={`t-${t.id}`}>{t.name}</label>)}</div></div>
      <div className="panels">{tabs.map((t) => <div key={t.id} className="row" tabIndex={0} role="group" aria-label={t.name}>{t.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>)}</div>
    </section>
    <nav className="tiles full" aria-label="Catégories">{cats.map((c) => { const f = of(c.slug).find((p) => p.id !== star?.id); return <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{f?.image && <img src={f.image} alt="" width={500} height={500} loading="lazy" />}<span>{c.name}</span></a>; })}</nav>
    <section><h2>Faut-il acheter en {MONTHS[m - 1]} ?</h2>
      <div className="season-wrap"><table className="season"><caption className="sr">Mois favorables par catégorie</caption>
        <thead><tr><th scope="col"><span className="sr">Catégorie</span></th>{MONTHS.map((n, i) => <th key={n} scope="col" className={i + 1 === m ? "now" : ""}><abbr title={n}>{n[0].toUpperCase()}</abbr></th>)}<th scope="col" className="say"><span className="sr">Conseil</span></th></tr></thead>
        <tbody>{cats.map((c) => { const on = c.bestMonths.includes(m); return (<tr key={c.slug}>
          <th scope="row"><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a></th>
          {MONTHS.map((n, i) => { const best = c.bestMonths.includes(i + 1); return <td key={n} className={i + 1 === m ? "now" : ""}><i className={best ? "best" : ""} /><span className="sr">{best ? "favorable" : ""}</span></td>; })}
          <td className={`say ${on ? "on" : ""}`}>{on ? "Mois favorable" : `Plutôt ${MONTHS[(c.bestMonths.find((x) => x > m) ?? Math.min(...c.bestMonths)) - 1]}`}</td></tr>); })}</tbody></table></div></section>
    <section><h2>Bien acheter</h2><div className="guides">{GUIDES.map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}><h3>{g.title}</h3><p>{g.answer}</p></a>)}</div></section>
  </>);
}
