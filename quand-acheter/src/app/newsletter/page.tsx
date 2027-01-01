import Icon from "@/components/Icon";
import Lettre from "@/components/Lettre";
import { coherent, page as share } from "@/lib/share";
import { lettre, universLettre } from "@/lib/lettre";
import { product, eur, withVerdict } from "@/lib/data";
import { set } from "@/lib/market";
import { LETTRE } from "../../../config/lettre.mjs";
const ouverte = !!(LETTRE.fr.liste && LETTRE.fr.modele);
export const metadata = coherent({ ...share({ title: "La lettre des baisses de prix, chaque jeudi", description: "Chaque jeudi matin, les prix qui ont le plus baissé en Belgique dans les rayons que vous choisissez. Gratuit, désinscription en un clic.", path: "/newsletter/", img: "baisses" }), robots: { index: ouverte, follow: true } });
export default function Page() {
  // Aperçu : ce que contiendrait la lettre aujourd'hui, toutes catégories confondues.
  const apercu = lettre(3).flatMap((u) => u.items).sort((a, b) => b.baisse - a.baisse).slice(0, 4).flatMap((x) => { const p = product(x.slug); return p ? [{ x, p: withVerdict(p) }] : []; });
  return (<div className="nl-g">
    <div className="nl-a">
      <h1 className="h-ic"><Icon id="baisses" className="ic-xl" /><span>La lettre des baisses de prix</span></h1>
      <p className="lead">Chaque jeudi matin, les produits dont le prix a le plus baissé dans la semaine, seulement dans les rayons que vous choisissez.</p>
      <Lettre univers={universLettre()} ouverte={ouverte} />
    </div>
    {/* À droite sur ordinateur, sous le formulaire sur téléphone : les vraies plus fortes baisses de la semaine, celles de la lettre. */}
    {apercu.length > 0 && <aside className="nl-p" aria-labelledby="nl-p-t"><h2 id="nl-p-t">Cette semaine, vous auriez reçu</h2>
      <ol role="list">{apercu.map(({ x, p }) => <li key={p.id}><a href={`/produit/${p.slug}/`}>{x.image && <img src={x.image} srcSet={set(x.image)} sizes="72px" alt="" width={72} height={72} loading="lazy" />}<span><b>{x.nom}</b><small><em>−{x.baisse} %</em> en 7 jours : {eur(x.prix)}, contre {eur(x.avant)}</small></span></a></li>)}</ol>
    </aside>}
  </div>);
}
