import Icon from "@/components/Icon";
import Lettre from "@/components/Lettre";
import ProductCard from "@/components/ProductCard";
import { page as share } from "@/lib/share";
import { lettre, universLettre } from "@/lib/lettre";
import { product, eur, withVerdict } from "@/lib/data";
import { LETTRE } from "../../../config/lettre.mjs";
const ouverte = !!(LETTRE.fr.liste && LETTRE.fr.modele);
export const metadata = { ...share({ title: "La lettre des baisses de prix, chaque jeudi", description: "Chaque jeudi matin, les prix qui ont le plus baissé en Belgique dans les rayons que vous choisissez. Gratuit, désinscription en un clic.", path: "/newsletter/", img: "baisses" }), robots: { index: ouverte, follow: true } };
export default function Page() {
  // Aperçu : ce que contiendrait la lettre aujourd'hui, toutes catégories confondues.
  const apercu = lettre(3).flatMap((u) => u.items).sort((a, b) => b.baisse - a.baisse).slice(0, 4).flatMap((x) => { const p = product(x.slug); return p ? [{ x, p: withVerdict(p) }] : []; });
  return (<>
    <h1 className="h-ic"><Icon id="baisses" className="ic-xl" /><span>La lettre des baisses de prix</span></h1>
    <p className="lead">Chaque jeudi matin, les produits dont le prix a le plus baissé dans la semaine, seulement dans les rayons que vous choisissez.</p>
    <Lettre univers={universLettre()} ouverte={ouverte} />
    {apercu.length > 0 && <section><h2>Cette semaine, vous auriez reçu</h2><div className="products">{apercu.map(({ x, p }) => <div key={p.id} className="deal"><ProductCard p={p} /><p><b>−{x.baisse} %</b> en 7 jours, contre {eur(x.avant)}</p></div>)}</div></section>}
  </>);
}
