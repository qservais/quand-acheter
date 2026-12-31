import type { ReactNode } from "react";
import ProductCard from "@/components/ProductCard";
import VoirMagasin from "@/components/VoirMagasin";
import { eur, merchant } from "@/lib/data";
import { date as dateBrute } from "@/lib/market";
import { cohortes, type Remise } from "@/lib/soldes";
const le = (d: string) => dateBrute(d).replace(/^1 /, "1er ");
// Remises des pages Soldes. Le titre « 30 jours » ne coiffe que les fiches dont l'historique couvre la fenêtre ; les autres ont leur section,
// avec la date de leur premier relevé. La ligne nomme le magasin et les deux prix comparés : la carte peut montrer l'offre moins chère d'un autre magasin.
export const ligneRemise = (x: Remise): ReactNode => <p><b>−{Math.round(x.off * 100)} %</b> chez {merchant(x.p.merchant).name} : {eur(x.prix)} contre {eur(x.bas)}, {x.complet ? "son plus bas des 30 jours précédents" : `son plus bas relevé depuis le ${le(x.depuis)}`}</p>;
export default function Remises({ l, titre, type, lead = 0, bouton = true }: { l: Remise[]; titre: string; type?: boolean; lead?: number; bouton?: boolean }) {
  const { complets, partiels } = cohortes(l);
  const grille = (g: Remise[], n: number) => <div className="products">{g.map((x, i) => <div key={x.p.id} className="deal"><ProductCard type={type} p={x.p} lead={i < n} />{ligneRemise(x)}{bouton && <VoirMagasin p={x.p} zone="soldes" />}</div>)}</div>;
  return (<>{complets.length > 0 && <section><h2>{titre}</h2>{grille(complets, lead)}</section>}
    {partiels.length > 0 && <section><h2>Sous leur plus bas relevé, suivis depuis moins de 30 jours</h2><p className="stat">La comparaison part de la date indiquée sur chaque produit.</p>{grille(partiels, complets.length ? 0 : lead)}</section>}</>);
}
