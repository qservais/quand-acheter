import { choisir, remplir } from "@/lib/partenaires.mjs";
import { litre, mazout } from "@/lib/mazout";
import { OFFRES } from "../../config/partenaires.mjs";
import { KWH, PRIX_KWH } from "../../config/consommations.mjs";
import "./bon-a-savoir.css";
type Page = "guide" | "fiche" | "rayon" | "combustible";
// Carte « Bon à savoir » : une offre partenaire liée au sujet de la page (config/partenaires.mjs), ou rien.
// Les chiffres viennent du site (consommations moyennes, prix du mazout du jour) ; le lien est celui du partenaire.
export default function BonASavoir({ page, rayon, guide }: { page: Page; rayon?: string; guide?: string }) {
  const apercu = process.env.NODE_ENV === "development", jour = new Date().toISOString().slice(0, 10);
  const o = choisir({ page, rayon, guide }, OFFRES, jour, apercu);
  if (!o) return null;
  const c = rayon ? (KWH as Record<string, { kwh: number; nom: string }>)[rayon] : undefined, m = o.type === "combustible" ? mazout() : null;
  const v = { kwh: c?.kwh.toLocaleString("fr-BE"), euros: c ? `${Math.round(c.kwh * PRIX_KWH).toLocaleString("fr-BE")}\u00a0€` : undefined,
    appareil: c?.nom, Appareil: c ? c.nom[0].toUpperCase() + c.nom.slice(1) : undefined, prix: m ? litre(m.prix) : undefined };
  const titre = remplir(o.titre, v), texte = remplir(o.texte, v);
  if (titre === null || texte === null) return null;
  return (<aside className="bas" aria-label="Bon à savoir">
    <p className="bas-e"><span>Bon à savoir</span>{o.etiquette}</p>
    <p className="bas-t">{titre}</p>
    <p className="bas-p">{texte}</p>
    <a className="bas-b" href={o.lien || "#"} rel="sponsored nofollow noopener" target="_blank" data-m={o.marchand} data-z={`partenaire-${page}`}>{o.bouton}<span aria-hidden="true">↗</span></a>
    {o.mentions?.map((x) => <p key={x} className="bas-m">{x}</p>)}
    {!o.lien && <p className="bas-m bas-a">Aperçu : lien en attente d’acceptation, rien n’est affiché sur le site.</p>}
  </aside>);
}
