import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import { allProducts, withVerdict } from "@/lib/data";
const y = new Date().getFullYear();
export const metadata: Metadata = { title: `Black Friday ${y} : vraies et fausses promos`,
  description: `Les promos du Black Friday ${y} sont-elles vraiment intéressantes ? Nous comparons chaque prix à son historique réel.`, alternates: { canonical: "/black-friday/" } };
export default function Page() {
  const ps = allProducts().map(withVerdict);
  const fake = ps.filter((p) => p.v.fakePromo), real = ps.filter((p) => p.v.tone === "good");
  return (<>
    <h1>Black Friday {y} : vraie promo ou pas ?</h1>
    <h2>Vraiment au plus bas ({real.length})</h2>
    {real.length ? <div className="products edge full">{real.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p className="muted">Aucun produit pour l'instant.</p>}
    <h2>Promos à relativiser ({fake.length})</h2>
    {fake.length ? <div className="products edge full">{fake.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p className="muted">Aucune pour l'instant.</p>}
  </>);
}
