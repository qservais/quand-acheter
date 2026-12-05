// Le moment d'acheter dans un rayon saisonnier : où en est-on de l'année par rapport aux meilleurs mois du rayon.
// Calculé à la construction du site (reconstruit chaque jour) à partir de config/categories.mjs.
export type Moment = {
  mois: number; jour: number; dansLeMois: number; on: boolean;
  // Rayon de saison : dernier jour de la période favorable en cours. Hors saison : premier jour de la prochaine.
  fin?: Date; debut?: Date; prochain: number; jours: number;
};
const UTC = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
export function moment(best: number[], now = new Date()): Moment {
  const y = now.getFullYear(), m = now.getMonth() + 1, jour = now.getDate(), dansLeMois = new Date(y, m, 0).getDate(), today = UTC(y, m, jour);
  const on = best.includes(m), apres = (x: number) => (x - m + 12) % 12;
  if (on) {
    // Mois favorables consécutifs : « avril et mai » font une seule période.
    let k = m; while (best.includes(k % 12 + 1) && k % 12 + 1 !== m) k = k % 12 + 1;
    const yy = k < m ? y + 1 : y, fin = UTC(yy, k, new Date(yy, k, 0).getDate());
    const prochain = [...best].filter((x) => apres(x) > apres(k)).sort((a, b) => apres(a) - apres(b))[0] ?? m;
    return { mois: m, jour, dansLeMois, on, fin, prochain, jours: Math.round((fin.getTime() - today.getTime()) / 864e5) + 1 };
  }
  const prochain = [...best].sort((a, b) => apres(a) - apres(b))[0], debut = UTC(prochain < m ? y + 1 : y, prochain, 1);
  return { mois: m, jour, dansLeMois, on, debut, prochain, jours: Math.round((debut.getTime() - today.getTime()) / 864e5) };
}
// Angle (en degrés, 0 en haut, sens des aiguilles) d'un jour de l'année sur la roue : chaque mois occupe 30°.
export const angle = (mois: number, jour = 1, dansLeMois = 30) => (mois - 1) * 30 + ((jour - 1) / dansLeMois) * 30;
