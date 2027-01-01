import type { ReactNode } from "react";
import Icon from "@/components/Icon";
import Name from "@/components/Name";
import VoirMagasin from "@/components/VoirMagasin";
import { eur, merchant } from "@/lib/data";
import { date as dateBrute, set } from "@/lib/market";
import { cohortes, type Remise } from "@/lib/soldes";
const le = (d: string) => dateBrute(d).replace(/^1 /, "1er ");
// Remises des pages Soldes. Le titre « 30 jours » ne coiffe que les fiches dont l'historique couvre la fenêtre ; les autres ont leur section,
// avec la date de leur premier relevé. La ligne nomme le magasin et les deux prix comparés : le bouton peut mener à l'offre moins chère d'un autre magasin.
const repere = (x: Remise) => x.soldes ? (x.complet ? "son plus bas des 30 jours avant les soldes" : `son plus bas relevé avant les soldes, depuis le ${le(x.depuis)}`) : x.complet ? "son plus bas des 30 jours précédents" : `son plus bas relevé depuis le ${le(x.depuis)}`;
export const ligneRemise = (x: Remise): ReactNode => <p><b>−{Math.round(x.off * 100)} %</b> chez {x.mag ?? merchant(x.p.merchant).name} : {eur(x.prix)} contre {eur(x.bas)}, {repere(x)}</p>;
// Ligne compacte, pas une grande carte photo : sur une page de soldes on vient pour le prix, la remise et sa preuve, visibles dès le premier écran
// (contre-audit du 31/12/2026 : première rangée de photos sans prix). Un seul signal par produit : le prix, le prix de référence daté et l'écart.
export default function Remises({ l, titre, lead = 0, ensemble = false }: { l: Remise[]; titre: string; lead?: number; ensemble?: boolean }) {
  // ensemble : une seule section, sous un titre qui ne parle pas de 30 jours ; chaque ligne dit sa propre référence.
  const { complets, partiels } = ensemble ? { complets: l, partiels: [] } : cohortes(l);
  const liste = (g: Remise[], n: number) => <ul role="list" className="rm">{g.map((x, i) => <li key={x.p.id}>
    <a className="rm-i" href={`/produit/${x.p.slug}/`} tabIndex={-1} aria-hidden="true">{x.p.image ? <img src={x.p.image} srcSet={set(x.p.image)} sizes="112px" alt="" width={112} height={112} {...(i < n ? { fetchPriority: "high" as const } : { loading: "lazy" as const, decoding: "async" as const })} /> : <Icon id={x.p.category} className="sans-photo" />}</a>
    <div className="rm-t"><a href={`/produit/${x.p.slug}/`}><Name name={x.p.name} /></a>
      <p className="rm-p"><strong>{eur(x.prix)}</strong> <span>contre {eur(x.bas)}</span> <b>−{Math.round(x.off * 100)} %</b></p>
      <small>Chez {x.mag ?? merchant(x.p.merchant).name}, par rapport à {repere(x)}</small></div>
    <VoirMagasin p={x.p} zone="soldes" /></li>)}</ul>;
  return (<>{complets.length > 0 && <section className="rm-s">{titre && <h2>{titre}</h2>}{liste(complets, lead)}</section>}
    {partiels.length > 0 && <section className="rm-s"><h2>Sous leur plus bas relevé, suivis depuis moins de 30 jours</h2>{liste(partiels, complets.length ? 0 : lead)}</section>}</>);
}
