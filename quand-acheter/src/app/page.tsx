import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { allProducts, categories, withVerdict, meta, MONTHS } from "@/lib/data";

export default function Home() {
  const ps = allProducts().map(withVerdict);
  const good = ps.filter((p) => p.v.tone === "good").slice(0, 12);
  const m = new Date().getMonth() + 1;
  const now = categories.filter((c) => c.bestMonths.includes(m));
  return (<>
    <h1>Acheter maintenant ou attendre ?</h1>
    <p className="muted">Nous relevons chaque jour le prix de {ps.length} produits pour vous dire si c'est le bon moment.
      {meta().lastRun && ` Dernier relevé : ${new Date(meta().lastRun!).toLocaleString("fr-BE")}.`}</p>
    {now.length > 0 && <><h2>Bon mois pour acheter ({MONTHS[m - 1]})</h2>
      <p>{now.map((c, i) => <span key={c.slug}>{i ? " · " : ""}<Link href={`/meilleur-moment-pour-acheter/${c.slug}`}>{c.name}</Link></span>)}</p></>}
    {good.length > 0 && <><h2>Au plus bas en ce moment</h2><div className="grid-cards">{good.map((p) => <ProductCard key={p.id} p={p} />)}</div></>}
    <h2>Par catégorie</h2>
    <div className="grid-cards">{categories.map((c) => (
      <Link key={c.slug} className="card" href={`/meilleur-moment-pour-acheter/${c.slug}`}>
        <div><strong>{c.name}</strong><span className="muted">Meilleurs mois : {c.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}</span></div>
      </Link>))}</div>
  </>);
}
