import Icon from "@/components/Icon";
import Ask from "@/components/Ask";
import ProductCard from "@/components/ProductCard";
import { ajouts } from "@/lib/demandes";
import { page as share } from "@/lib/share";
import { CONTACT_EMAIL } from "../../../config/site.mjs";
export const metadata = share({ title: "Faire suivre le prix d’un produit", description: "Collez le lien d’un produit vendu en Belgique : son prix est analysé, puis relevé chaque jour.", path: "/ajouter/", img: "ajouter" });
export default function Page() { const l = ajouts(8);
  return (<><h1 className="h-ic"><Icon id="ajouter" className="ic-xl" /><span>Faire suivre un produit</span></h1><Ask mail={CONTACT_EMAIL} />
    <noscript><p className="lead">Envoyez le lien à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p></noscript>
    {l.length > 0 && <section><h2>Ajoutés grâce aux visiteurs</h2><div className="products">{l.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>}</>); }
