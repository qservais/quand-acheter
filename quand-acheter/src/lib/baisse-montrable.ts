// Sans import : lu tel quel par tests/baisse-montrable.test.mjs.
// Une baisse affichée (accueil, /baisses/, flux) porte sur un prix confirmé qui est aussi le moins cher en stock, au centime près.
export const baisseMontrable = (x: { confirme: boolean; suivi: number; meilleur: number | null }) => x.confirme && x.meilleur != null && x.suivi > 0 && Math.abs(x.meilleur - x.suivi) < 0.011;
