// Suivi des liens payés : clics comptés par le site contre clics vus par le réseau, par magasin. Des nombres de clics et de ventes, jamais de montant.
//   ok            le réseau voit au moins la moitié des clics du site
//   à vérifier    au moins 10 clics sur le site, moins de la moitié vus par le réseau : lien cassé, ou clics de robots écartés par le réseau
//   peu de clics  moins de 10 clics : rien à conclure        · non lu  le réseau ne donne pas ses clics
export const SEUIL = 10;
export const DEBUT_FIABLE = "2026-12-22"; // avant, des robots gonflaient les clics du site
const cle = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, "");
export function suivi(clicsSite, reseaux) {
  const parNom = new Map(), de = (nom) => parNom.get(cle(nom)) ?? (parNom.set(cle(nom), { magasin: nom, reseau: null, clicsSite: 0, clicsReseau: null, ventes: null }), parNom.get(cle(nom)));
  for (const r of reseaux) { const x = de(r.magasin); x.reseau = r.reseau; x.clicsReseau = r.clics; x.ventes = r.ventes; }
  for (const { marchand, n } of clicsSite) de(marchand).clicsSite += n;
  return [...parNom.values()].map((x) => ({ ...x, etat: x.clicsReseau == null ? "non lu" : x.clicsSite < SEUIL ? "peu de clics" : x.clicsReseau * 2 >= x.clicsSite ? "ok" : "à vérifier" }))
    .sort((a, b) => b.clicsSite - a.clicsSite || a.magasin.localeCompare(b.magasin, "fr"));
}
