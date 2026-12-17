// Cycle annuel des téléviseurs (silo TV, src/lib/tv-silo.ts, docs/seo/2026-12-17-silos-quand-acheter.md).
// Dates des salons : seulement celles publiées par l'organisateur, une ligne par édition, à saisir dès l'annonce. Sans ligne, la page dit « début janvier ».
export const CES = { "2027": ["2027-01-06", "2027-01-09"] };
export const CES_SOURCE = { name: "CES, Consumer Technology Association", url: "https://www.ces.tech/" };
// Le cycle habituel des fabricants (général, sans date) : annonce des gammes au CES, arrivée en magasin au printemps, fin de série de l'ancienne gamme.
// Le Black Friday et les soldes sont calculés (src/lib/events.ts).
export const PHASES = [
  { mois: [1], nom: "CES", texte: "Annonce des gammes de l’année" },
  { mois: [3, 4, 5, 6], nom: "Arrivée en magasin", texte: "Les nouvelles gammes arrivent, taille par taille" },
  { mois: [11], nom: "Black Friday", texte: "Les remises les plus larges de l’année" },
];
