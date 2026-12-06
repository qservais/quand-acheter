import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { kind, noel } from "@/lib/collections";
import { page as share } from "@/lib/share";
export const metadata = share({ title: noel ? "Idées cadeaux de Noël par budget en Belgique" : "Idées cadeaux par budget en Belgique", description: `Cadeaux à moins de ${kind("cadeau").map((c) => c.max).join(", ")} € : high-tech, LEGO, jeux de société, cartes Pokémon… au bon prix, les vraies baisses d’abord.`, path: "/idees-cadeaux/", img: "idees-cadeaux" });
export default function Page() { const l = kind("cadeau");
  return (<><h1 className="h-ic"><Icon id="cadeaux" className="ic-xl" /><span>{noel ? "Idées cadeaux de Noël par budget" : "Idées cadeaux par budget"}</span></h1><div className="chips">{l.map((c) => <a key={c.slug} href={c.path}>{c.short}</a>)}</div>
    {l.map((c) => <section key={c.slug}><h2>{c.short}</h2><div className="products">{c.items.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} modele />)}</div><p className="all"><a className="btn" href={c.path}>Les {c.items.length} idées</a></p></section>)}</>); }
