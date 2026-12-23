import { offers } from "@/lib/offers";
import { moinsChere } from "@/lib/prix-actuel";
import type { Product } from "@/lib/data";
// Accès direct au magasin le moins cher en stock sous une carte de liste (baisses, soldes, duels), comme le bouton « Voir ↗ » des pages « Quand acheter » :
// là, 12 clics marchands pour 23 vues ; sur les listes sans bouton, 1 pour 180. Le magasin est celui du meilleur prix (lib/offers, best), jamais choisi par commission.
// Le bouton ne mène qu'à un magasin vers lequel on a un lien : le moins cher en stock parmi ceux-là, sans annoncer de prix (le vrai moins cher, lui, est dit par la carte).
// Sans offre rémunérée en stock : rien, la carte mène à la fiche comme avant.
export default function VoirMagasin({ p, zone, nom }: { p: Product; zone: string; nom?: string }) {
  const o = moinsChere(offers(p).filter((x) => x.url && x.aff)); if (!o?.stock) return null;
  // Sous une carte, le bouton garde son texte court ; son nom accessible ajoute le produit (WCAG 2.4.4 : 87 liens « Voir chez Coolblue » identiques sur /baisses/).
  // Avec `nom` (duels), le produit est déjà dans le texte visible.
  return <a className="voir-mag" href={o.url} rel="sponsored nofollow noopener" target="_blank" data-m={o.name} data-z={zone} aria-label={nom ? undefined : `Voir chez ${o.name} : ${p.name} (nouvel onglet)`}>Voir {nom ? `${nom} ` : ""}chez {o.name} ↗</a>;
}
