import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import { live, inStock, withVerdict, navCategories } from "@/lib/data";
const y = new Date().getFullYear();
export const metadata: Metadata = { title: `Black Friday ${y} : vraies et fausses promos`,
  description: `Les promos du Black Friday ${y} sont-elles vraiment intéressantes ? Nous comparons chaque prix à son historique réel.`, alternates: { canonical: "/black-friday/" } };
export default function Page() {
  const ps = live().map(withVerdict);
  const fake = ps.filter((p) => p.v.fakePromo), real = ps.filter((p) => p.v.tone === "good");
  return (<>
    <h1>Black Friday {y} : vraie promo ou pas ?</h1>
    <h2>Vraiment au plus bas ({real.length})</h2>
    {real.length ? <div className="products edge full">{real.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p className="muted">Aucun produit pour l'instant.</p>}
    <h2>Promos à relativiser ({fake.length})</h2>
    {fake.length ? <div className="products edge full">{fake.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p className="muted">Aucune pour l'instant.</p>}
    <h2>Les catégories à surveiller en novembre</h2>
    <nav className="rail" aria-label="Catégories">{navCategories.filter((c) => c.bestMonths.includes(11)).map((c) => { const f = ps.find((p) => p.category === c.slug && p.image && inStock(p)); return <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{f?.image && <i><img src={f.image} alt="" width={132} height={132} loading="lazy" /></i>}<span>{c.name}</span></a>; })}</nav>
  </>);
}
