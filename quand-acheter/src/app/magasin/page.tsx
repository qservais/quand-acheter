import Ariane from "@/components/Ariane";
import { crumbs, ldJson } from "@/lib/market";
import LogoMarchand from "@/components/LogoMarchand";
import { magasins } from "@/lib/magasins";
import { page as share } from "@/lib/share";
export const metadata = share({ title: "Magasins : vrais prix et promos du jour en Belgique", description: "Coolblue, bol, DreamLand, Joybuy… Les prix relevés chaque jour, magasin par magasin, et qui est le moins cher.", path: "/magasin/", img: "magasins" });
export default function Page() {
  const l = magasins().filter((m) => m.ok);
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(crumbs(["Magasins"])) }} />
    <Ariane l={[["Magasins", "/magasin/"]]} />
    <h1>Les magasins</h1>
    <p className="lead">Les prix de {l.length} magasins belges, relevés chaque jour. Pour chacun : ce qu’il a en stock, là où il est le moins cher et ses vraies promos.</p>
    <ul role="list" className="mg-l">{l.map((m) => <li key={m.slug}><a href={m.path}><LogoMarchand nom={m.name} /><span><b>{m.name}</b><small>{m.items.length.toLocaleString("fr-BE")} produits{m.moins.length > 0 && <> · le moins cher sur {m.moins.length}</>}{m.baisses.length > 0 && <> · {m.baisses.length} vraies promos</>}</small></span></a></li>)}</ul>
    <p className="mg-pas">Pas encore comparé ici : <a href="https://sovrn.co/lq4d2ml" rel="sponsored nofollow noopener" target="_blank" data-m="Krëfel" data-z="magasins">Krëfel</a> (lien partenaire).</p>
  </>);
}
