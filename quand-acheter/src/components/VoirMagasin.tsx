import { best } from "@/lib/offers";
import type { Product } from "@/lib/data";
// Accès direct au magasin le moins cher en stock sous une carte de liste (baisses, soldes, duels), comme le bouton « Voir ↗ » des pages « Quand acheter » :
// là, 12 clics marchands pour 23 vues ; sur les listes sans bouton, 1 pour 180. Le magasin est celui du meilleur prix (lib/offers, best), jamais choisi par commission.
// Sans offre rémunérée en stock : rien, la carte mène à la fiche comme avant.
export default function VoirMagasin({ p, zone, nom }: { p: Product; zone: string; nom?: string }) {
  const o = best(p); if (!o.stock || !o.url || !o.aff) return null;
  return <a className="voir-mag" href={o.url} rel="sponsored nofollow noopener" target="_blank" data-m={o.name} data-z={zone}>Voir {nom ? `${nom} ` : ""}chez {o.name} ↗</a>;
}
