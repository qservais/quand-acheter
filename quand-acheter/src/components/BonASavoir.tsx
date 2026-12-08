import { choisir, remplir } from "@/lib/partenaires.mjs";
import { litre, mazout } from "@/lib/mazout";
import { OFFRES } from "../../config/partenaires.mjs";
import { KWH, PRIX_KWH } from "../../config/consommations.mjs";
import Apparait from "./Apparait";
import "./banniere.css";
import "./bon-a-savoir.css";
type Page = "guide" | "fiche" | "rayon" | "combustible";
// Bannière partenaire : une offre liée au sujet de la page (config/partenaires.mjs), ou rien.
// Même dessin animé que les bannières du site (fond sombre, chiffre qui surgit, illustration qui glisse), mais une seule offre,
// sur mobile comme sur ordinateur. Les chiffres viennent du site (consommations moyennes, prix du mazout du jour).
export default function BonASavoir({ page, rayon, guide }: { page: Page; rayon?: string; guide?: string }) {
  const apercu = process.env.NODE_ENV === "development", jour = new Date().toISOString().slice(0, 10);
  const o = choisir({ page, rayon, guide }, OFFRES, jour, apercu);
  if (!o) return null;
  const c = rayon ? (KWH as Record<string, { kwh: number; nom: string }>)[rayon] : undefined, m = o.type === "combustible" ? mazout() : null;
  const v = { kwh: c?.kwh.toLocaleString("fr-BE"), euros: c ? `${Math.round(c.kwh * PRIX_KWH).toLocaleString("fr-BE")} €` : undefined,
    appareil: c?.nom, Appareil: c ? c.nom[0].toUpperCase() + c.nom.slice(1) : undefined, prix: m ? litre(m.prix) : undefined };
  const [accroche, sous, titre, texte] = [o.accroche, o.sous, o.titre, o.texte].map((t) => remplir(t, v));
  if (accroche === null || sous === null || titre === null || texte === null) return null;
  return (<div className="bp-w">
    <Apparait className="bp" label="Partenaire">
      <div className="bn-fond" aria-hidden="true"><i /><i /><i /></div>
      <a className="bp-a" href={o.lien || "#"} rel="sponsored nofollow noopener" target="_blank" data-m={o.marchand} data-z={`partenaire-${page}`}>
        <span className="bp-c"><b>{accroche}</b><small>{sous}</small></span>
        <span className="bp-t"><small>{o.etiquette}</small><strong>{titre}</strong><span>{texte}</span></span>
        <span className="bp-img"><img src={o.image} alt="" width={220} height={170} loading="lazy" decoding="async" /></span>
        <span className="bp-go">{o.bouton}<span aria-hidden="true">↗</span></span>
      </a>
    </Apparait>
    {o.mentions?.map((x) => <p key={x} className="bp-m">{x}</p>)}
    {!o.lien && <p className="bp-m bp-ap">Aperçu : lien en attente d’acceptation, rien n’est affiché sur le site.</p>}
  </div>);
}
