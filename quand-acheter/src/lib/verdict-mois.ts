// Verdict du mois en cours, tiré des meilleurs mois du rayon ou du modèle (rien d'autre) : recalculé à chaque publication.
import { MONTHS } from "./data";
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
export function verdictMois(meilleurs: number[], now = new Date()): { bon: boolean; texte: string } | null {
  const m0 = now.getUTCMonth() + 1;
  if (!meilleurs.length) return null;
  if (meilleurs.includes(m0)) return { bon: true, texte: `${cap(MONTHS[m0 - 1])} : bon moment pour acheter` };
  // Le prochain bon mois, dans l'ordre du calendrier à partir du mois suivant.
  const ensuite = Array.from({ length: 11 }, (_, i) => ((m0 + i) % 12) + 1).find((m) => meilleurs.includes(m))!;
  return { bon: false, texte: `Mieux vaut attendre ${MONTHS[ensuite - 1]}` };
}
