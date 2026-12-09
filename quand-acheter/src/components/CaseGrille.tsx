import type { Case } from "./Defil";
import "./banniere.css";
import "./case-grille.css";
// Case grand format glissée dans la grille d'un rayon, à la place de deux produits : offre partenaire (lien sponsorisé, clic compté)
// ou baisse du moment. Pas de classe .product : le tri et les filtres (Sort) l'ignorent, et elle disparaît dès qu'un tri est choisi.
export default function CaseGrille({ x, n }: { x: Case; n: number }) {
  return (<aside className="cg" aria-label={x.ext ? "Offre partenaire" : "Baisse du moment"}>
    <a className={`cg-a${x.ext ? " cg-o" : ""}`} href={x.href} {...(x.ext ? { rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.ext, "data-z": `grille-${n}` } : {})}>
      <span className="bn-fond" aria-hidden="true"><i /><i /><i /></span>
      <span className="cg-txt">
        <small className="cg-e">{x.etiquette}</small>
        <b className="cg-g">{x.gauche}</b><small className="cg-s">{x.sous}</small>
        <strong className="cg-t">{x.titre}</strong>
        {typeof x.bas === "string" ? <span className="cg-d">{x.bas}</span> : x.bas}
        <span className="cg-go">{x.bouton}</span>
      </span>
      <span className="cg-img"><img src={x.image} alt="" width={320} height={320} loading="lazy" decoding="async" /></span>
    </a>
  </aside>);
}
