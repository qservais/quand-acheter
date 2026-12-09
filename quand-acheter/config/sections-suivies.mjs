// Sections suivies à part dans la page pilote (visites et clics), d'après l'adresse de la page, en français et en néerlandais.
// Utilisé par pilote/metriques.mjs (visites du jour) et functions/pilote/stats.js (clics de la semaine).
export const SECTIONS = [
  // Cartes à collectionner : rayons cartes-*, pages par format et par extension (/meilleur/display-pokemon/, /beste/pokemon-booster-box/), prochaines sorties.
  { id: "tcg", nom: "Cartes à collectionner", re: /\/cartes-(?:pokemon|magic|lorcana|yu-gi-oh|dragon-ball|one-piece|star-wars)\/|\/[a-z-]*kaarten\/|^\/(?:prochaines-sorties|nieuwe-sets)\/|^\/(?:meilleur|beste)\/(?:(?:display|coffret-dresseur-elite|coffret|deck|booster)-[a-z-]+|(?:pokemon|magic|lorcana|yu-gi-oh|dragon-ball|one-piece|star-wars-unlimited)-[a-z0-9-]+)\/$/ },
  { id: "coffrets", nom: "Coffrets cadeaux", re: /^\/(?:idees-cadeaux\/coffrets|cadeau-ideeen\/geschenksets)\// },
];
export const sectionDe = (chemin) => SECTIONS.find((s) => s.re.test(chemin))?.id ?? null;
