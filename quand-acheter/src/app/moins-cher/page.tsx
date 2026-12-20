import Icon from "@/components/Icon";
import Gaps from "@/components/Gaps";
import { gaps, gapList } from "@/lib/collections";
import { eur, meta } from "@/lib/data";
import { crumbs, date, itemList, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import Ariane from "@/components/Ariane";
import ExtensionEncart from "@/components/ExtensionEncart";
const n = gaps().length;
export const metadata = share({ title: "Même produit, moins cher ailleurs : les écarts du jour", description: `${n.toLocaleString("fr-BE")} produits vendus à des prix différents selon le magasin en Belgique : Coolblue, Gomibo, Alternate, Electro Dépôt.`, path: "/moins-cher/", img: "moins-cher" });
export default function Page() { const l = gapList(60), day = meta().lastRun?.slice(0, 10) ?? "";
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Moins cher ailleurs"]), itemList("Moins cher ailleurs", l.map((x) => [x.p.name, `/produit/${x.p.slug}/`]))]) }} /><Ariane l={[]} /><h1 className="h-ic"><Icon id="moins-cher" className="ic-xl" /><span>Moins cher ailleurs</span></h1>{l.length > 0 ? <><p className="lead">{n.toLocaleString("fr-BE")} produits ont un prix différent selon le magasin. Le plus grand écart du jour : {eur(gaps()[0].gap)}.</p><p className="stat">Prix en stock, relevés au <time dateTime={day}>{date(day)}</time>.</p><ExtensionEncart /><Gaps list={l} /></> : <p className="lead">Les prochains écarts arrivent avec le relevé.</p>}</>); }
