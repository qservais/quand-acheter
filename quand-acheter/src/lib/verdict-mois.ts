// Repère du mois en cours, tiré des mois favorables saisis pour le rayon ou le modèle (config, pas nos relevés) : recalculé à chaque publication.
// Formulé comme un repère, jamais comme une injonction (« attendre … ») : tant que ces mois ne viennent pas des relevés, la page les libelle « repère habituel ».
import { MONTHS } from "./data";
export function verdictMois(meilleurs: number[], now = new Date()): { bon: boolean; texte: string } | null {
  const m0 = now.getUTCMonth() + 1;
  if (!meilleurs.length) return null;
  if (meilleurs.includes(m0)) return { bon: true, texte: `Mois habituellement favorable : ${MONTHS[m0 - 1]}, ce mois-ci` };
  // Le prochain bon mois, dans l'ordre du calendrier à partir du mois suivant.
  const ensuite = Array.from({ length: 11 }, (_, i) => ((m0 + i) % 12) + 1).find((m) => meilleurs.includes(m))!;
  return { bon: false, texte: `Prochain mois habituellement favorable : ${MONTHS[ensuite - 1]}` };
}
