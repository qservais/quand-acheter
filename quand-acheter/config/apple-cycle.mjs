// Cycle de sortie Apple (silo « Quand acheter un produit Apple », src/lib/apple.ts, docs/seo/2026-12-17-silos-quand-acheter.md).
// Deux sortes d'informations, jamais mélangées :
// - FAITS : seulement ce que les relevés du site prouvent. La date de première apparition de chaque génération n'est PAS écrite ici :
//   src/lib/apple.ts la lit dans data/products (premier prix relevé d'une fiche dont le nom porte la génération). Ici, seulement comment reconnaître
//   une génération dans un nom de fiche, et le rythme habituel d'Apple (général, sans date).
// - RUMEURS : attentes de la presse spécialisée, libellées « rumeur, non confirmé par Apple », avec leur source et la date de saisie.
//   La page les masque toute seule 120 jours après la saisie (RUMEUR_JOURS) : à relire et ressaisir à chaque annonce ou fuite sérieuse.
// À mettre à jour à chaque keynote : retirer la rumeur devenue fait (la nouvelle génération apparaît alors seule dans les relevés), saisir les suivantes.

// Gammes du silo : famille de la page fille (config/families.mjs), rythme habituel, et générations à reconnaître dans les noms (de la plus ancienne à la plus récente).
// MacBook Air : quand le nom ne cite aucune puce, l'année du modèle la donne (2025 = M4, présenté par Apple en mars 2025 ; 2026 = M5, comme les fiches « (2026) M5 »).
// « re » s'applique au nom de la fiche, déjà réduit aux membres de la famille (accessoires exclus par le motif de la famille). iPad : l'année du modèle, que les noms donnent plus souvent que la puce.
export const GAMMES = [
  { famille: "iphone", nom: "iPhone", rythme: "Nouveaux iPhone présentés chaque année en septembre ; un modèle d’entrée de gamme arrive parfois au printemps.",
    generations: [{ nom: "iPhone 16", re: /\biphone 16(?!e)\b/i }, { nom: "iPhone 17", re: /\biphone 17(?!e)\b/i }, { nom: "iPhone 18", re: /\biphone 18(?!e)\b/i }] },
  { famille: "macbook-air", nom: "MacBook Air", rythme: "Nouvelle puce en général au printemps ; certaines années à l’automne.",
    generations: [{ nom: "puce M4", re: /\bM4\b|\(2025\)(?!.*\bM\d\b)/ }, { nom: "puce M5", re: /\bM5\b|\(2026\)(?!.*\bM\d\b)/ }, { nom: "puce M6", re: /\bM6\b/ }] },
  { famille: "macbook-pro", nom: "MacBook Pro", rythme: "Nouvelles puces en général à l’automne ; certaines années au printemps.",
    generations: [{ nom: "puce M4", re: /\bM4\b/ }, { nom: "puce M5", re: /\bM5\b/ }, { nom: "puce M6", re: /\bM6\b/ }] },
  { famille: "imac", nom: "iMac", rythme: "Renouvelé moins souvent que les MacBook, au printemps ou à l’automne.",
    generations: [{ nom: "puce M4", re: /\bM4\b/ }, { nom: "puce M5", re: /\bM5\b/ }, { nom: "puce M6", re: /\bM6\b/ }] },
  { famille: "mac-mini", nom: "Mac mini", rythme: "Renouvelé moins souvent que les MacBook, au printemps ou à l’automne.",
    generations: [{ nom: "puce M4", re: /\bM4\b/ }, { nom: "puce M5", re: /\bM5\b/ }, { nom: "puce M6", re: /\bM6\b/ }] },
  { famille: "ipad-air", nom: "iPad Air", rythme: "Nouvelles générations surtout au printemps.", generations: [{ nom: "modèle 2025", re: /\(2025\)/ }, { nom: "modèle 2026", re: /\(2026\)/ }] },
  { famille: "ipad-pro", nom: "iPad Pro", rythme: "Nouvelles générations au printemps ou à l’automne.", generations: [{ nom: "modèle 2024 (puce M4)", re: /\(2024\)|\bM4\b/ }, { nom: "modèle 2025 (puce M5)", re: /\(2025\)|\bM5\b/ }] },
  { famille: "ipad-mini", nom: "iPad mini", rythme: "Renouvelé tous les deux à trois ans, à l’automne en général.", generations: [{ nom: "iPad mini 7 (2024)", re: /\bmini 7\b|\(2024\)/i }, { nom: "iPad mini 8 (2026)", re: /\bmini 8\b|\(2026\)/i }] },
];
// Mois habituels des annonces (rythme général, pas une date) : la frise du hub et de la page iPhone.
export const RYTHME = [
  { mois: [3, 4, 5], nom: "Printemps", texte: "Mac, iPad et parfois un iPhone d’entrée de gamme" },
  { mois: [9], nom: "Septembre", texte: "Nouveaux iPhone (et Apple Watch)" },
  { mois: [10, 11], nom: "Automne", texte: "Mac et iPad certaines années" },
];
// Rumeurs : jamais des faits. saisie = date à laquelle nous l'avons notée ; masquée après RUMEUR_JOURS.
export const RUMEUR_JOURS = 120;
export const RUMEURS = [
  { famille: "iphone", quand: "printemps 2027", texte: "iPhone 18 standard et iPhone 18e attendus au début de 2027, séparés des modèles Pro.", source: "MacRumors et Mark Gurman (Bloomberg)", saisie: "2026-12-17" },
  { famille: "iphone", quand: "mars 2027", texte: "Les fournisseurs d’écrans se prépareraient pour un lancement de l’iPhone 18 de base et de l’iPhone Air 2 en mars 2027.", source: "ETNews, repris par 9to5Mac (18 novembre 2026) et Forbes (30 novembre 2026)", saisie: "2026-12-11" },
  { famille: "iphone", quand: "septembre 2027", texte: "Un iPhone pour les 20 ans de la gamme est attendu à la rentrée 2027.", source: "MacRumors et Mark Gurman (Bloomberg)", saisie: "2026-12-17" },
  { famille: "macbook-air", quand: "2027", texte: "MacBook Air avec puce M6 attendu en 2027.", source: "MacRumors et Mark Gurman (Bloomberg)", saisie: "2026-12-17" },
  { famille: "ipad-air", quand: "début 2027", texte: "Nouveaux iPad attendus au début de 2027.", source: "MacRumors et Mark Gurman (Bloomberg)", saisie: "2026-12-17" },
];
