import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import Search from "@/components/Search";
import { allProducts, categories, withVerdict, eur, MONTHS, byCategory } from "@/lib/data";
import { GUIDES } from "@/lib/guides";
import { quote } from "@/lib/market";

export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  const ps = allProducts().map(withVerdict), m = new Date().getMonth() + 1;
  const rank = { good: 0, ok: 1, none: 2, wait: 3 };
  const drops = ps.filter((p) => quote(p).change < 0).sort((a, b) => quote(a).changePct - quote(b).changePct).slice(0, 8);
  const good = ps.filter((p) => p.v.tone === "good").slice(0, 8);
  const cats = [...categories].sort((a, b) => Number(b.bestMonths.includes(m)) - Number(a.bestMonths.includes(m)));
  const picks = cats.map((c) => byCategory(c.slug).map(withVerdict).sort((a, b) => rank[a.v.tone] - rank[b.v.tone]).slice(0, 2)).flat().slice(0, 12);
  return (<>
    <section className="hero full">
      <h1><span className="sr">J’achète ou j’attends ? Prix high-tech en Belgique</span>
        <svg className="wide" viewBox="0 0 1200 300" aria-hidden="true"><text x="0" y="268" textLength="1200" lengthAdjust="spacingAndGlyphs">J’ACHÈTE OU J’ATTENDS ?</text></svg>
        <svg className="tall" viewBox="0 0 400 445" aria-hidden="true"><text x="0" y="190" textLength="400" lengthAdjust="spacingAndGlyphs">J’ACHÈTE</text><text x="0" y="402" textLength="400" lengthAdjust="spacingAndGlyphs">J’ATTENDS ?</text></svg>
      </h1>
      <Search items={ps.map((p) => ({ slug: p.slug, name: p.name, price: eur(p.v.current) }))} />
    </section>
    <nav className="rail" aria-label="Catégories">{cats.map((c) => { const f = byCategory(c.slug).find((p) => p.image && !/apple tv|shield/i.test(p.name)); return <Link key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}`}>{f?.image && <img src={f.image} alt="" width={64} height={64} loading="lazy" />}<span>{c.name}</span></Link>; })}</nav>
    {drops.length > 0 && <section><h2>En baisse au dernier relevé</h2><div className="products">{drops.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>}
    {good.length > 0 && <section><h2>Au plus bas relevé</h2><div className="products">{good.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>}
    <section><h2>Faut-il acheter en {MONTHS[m - 1]} ?</h2>
      <div className="season-wrap"><table className="season"><caption className="sr">Mois favorables par catégorie</caption>
        <thead><tr><th scope="col"><span className="sr">Catégorie</span></th>{MONTHS.map((n, i) => <th key={n} scope="col" className={i + 1 === m ? "now" : ""}><abbr title={n}>{n[0].toUpperCase()}</abbr></th>)}<th scope="col" className="say"><span className="sr">Conseil</span></th></tr></thead>
        <tbody>{cats.map((c) => { const on = c.bestMonths.includes(m); return (<tr key={c.slug}>
          <th scope="row"><Link href={`/meilleur-moment-pour-acheter/${c.slug}`}>{c.name}</Link></th>
          {MONTHS.map((n, i) => { const best = c.bestMonths.includes(i + 1); return <td key={n} className={i + 1 === m ? "now" : ""}><i className={best ? "best" : ""} /><span className="sr">{best ? "favorable" : ""}</span></td>; })}
          <td className={`say ${on ? "on" : ""}`}>{on ? "Mois favorable" : `Plutôt ${MONTHS[(c.bestMonths.find((x) => x > m) ?? Math.min(...c.bestMonths)) - 1]}`}</td></tr>); })}</tbody></table></div></section>
    <section><h2>À suivre</h2><div className="products">{picks.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>
    <section><h2>Bien acheter</h2><div className="guides">{GUIDES.map((g) => <Link key={g.slug} href={`/guides/${g.slug}`}><h3>{g.title}</h3><p>{g.answer}</p></Link>)}</div></section>
  </>);
}
