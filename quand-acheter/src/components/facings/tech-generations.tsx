import type { CSSProperties } from "react";
import { eur } from "@/lib/data";
import { lignees, type Lignee } from "@/lib/facings/tech/gen";
// Frise des générations : pour chaque lignée suivie, la génération d'avant à côté de la plus récente, au prix le plus bas en stock.
// Rendu serveur, sans script. Aucune date : seules les générations présentes dans les données.
// ls : lignées déjà choisies (une marque, src/components/SmartphonesSilo.tsx) ; une seule suffit alors.
export default function TechGenerations({ cat, ls: choisies }: { cat: string; ls?: Lignee[] }) {
  const ls = choisies ?? lignees(cat); if (ls.length < (choisies ? 1 : 2)) return null;
  return (<figure className="tc-gens" aria-labelledby="tc-gens-t">
    <figcaption id="tc-gens-t" className="tc-t">Génération d’avant ou plus récente{" "}? <small>prix le plus bas en stock aujourd’hui</small></figcaption>
    <ol className="tc-lignes">{ls.map((l) => <li key={l.noeuds.at(-1)!.slug}>
      <ol className="tc-frise" style={{ "--k": l.noeuds.length } as CSSProperties}>{l.noeuds.map((x) => <li key={x.slug} className={x.neuf ? "neuf" : undefined}><a href={`/produit/${x.slug}/`}>
        <i aria-hidden="true" /><b>{x.nom}</b><span className="tc-px">{eur(x.prix)}{!l.v && x.v && <small> en {x.v}</small>}</span>
        {x.neuf ? <small className="tc-tag">la plus récente</small> : x.moins != null && x.moins !== 0 ? <small className={`tc-tag ${x.moins > 0 ? "moins" : "plus"}`}>{x.moins > 0 ? `${eur(x.moins)} de moins` : `${eur(-x.moins)} de plus`}</small> : null}
      </a></li>)}</ol>
      {l.v && <p className="tc-v">en {l.v}</p>}
    </li>)}</ol>
  </figure>);
}
