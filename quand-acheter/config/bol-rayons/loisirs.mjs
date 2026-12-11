// Rayons « loisirs » alimentés par bol seulement (format : voir config/bol.mjs).
export default {
  // bol : « Jeux PS5 » (bol.com/be/fr/l/jeux-ps5/74745/), « Jeux Nintendo Switch 2 » (bol.com/be/fr/l/jeux-nintendo-switch-2/74795/)
  //   et « Jeux Nintendo Switch » (bol.com/be/fr/l/jeux-nintendo-switch/74820/) : jeux en boîte, catégories propres.
  // On écarte codes numériques, cartes cadeaux, abonnements, amiibo, manettes, consoles, et les versions PS4, Xbox ou PC égarées.
  // Le titre français de bol omet souvent la console (« Sackboy : A Big Adventure ») : on l'ajoute d'après la catégorie bol.
  "jeux-video": { cats: ["74745", "74795", "74820"], max: 200, plateformes: { 74745: "PS5", 74795: "Nintendo Switch 2", 74820: "Nintendo Switch" }, exclut: /code de t[ée]l[ée]chargement|download ?code|downloadcode|\bcode digital|\bdigital code|\bpsn\b|e-?shop|carte[- ]cadeau|gift ?card|cadeaukaart|abonnement|membership|lidmaatschap|\bonline\b.*\bmois\b|\bdlc\b|season pass|amiibo|figurine|peluche|manette|controller|\bconsole\b|guide officiel|artbook|^(?!.*\b(ps5|switch)\b).*\b(ps4|xbox|pc)\b/i },
  // bol : « Pianos numériques » (bol.com/be/fr/l/pianos-numeriques/71060/) et « Claviers » (bol.com/be/fr/l/claviers/43441/).
  // Les deux sont dominées par des claviers sans marque pour enfants (Finesse, VEVOR, MAX, PIXMY) : on ne garde que les marques d'instruments,
  // puis on écarte les mini-claviers (Casio SA, Yamaha PSS), jouets, contrôleurs MIDI et accessoires vendus sous la marque (« Roland KSC-90 support… »).
  "pianos-numeriques": { cats: ["71060", "43441"], max: 200, exclut: /^(?!.*\b(yamaha|roland|casio|kawai|korg|nord|kurzweil|alesis|medeli|dexibell|ketron|gewa|artesia)\b)|^\s*(\S+\s+){0,3}(supports?|stand|bancs?|banquette|tabouret|housse|[ée]tui|sac|p[ée]dales?|p[ée]dalier|pedal|casque|adaptateur|alimentation|pupitre|c[âa]ble|cover)\b|\bSA-?\d|\bPSS-?\w|\bmini\b|jouet|speelgoed|contr[ôo]leur|controller/i },
  // bol : « Vélos d'appartement » (bol.com/be/fr/l/velos-d-appartement/14788/, y compris vélos de spinning), « Tapis de course » (bol.com/be/fr/l/tapis-de-course/14786/)
  //   et « Rameurs » (bol.com/be/fr/l/rameurs/14793/). Les vélos elliptiques ne sont pas pris (3 catégories au plus).
  // On écarte huiles et petits appareils glissés dans ces catégories (plancher pelvien, appareils abdos « type équitation », home-trainers pour vélo de route).
  fitness: { cats: ["14788", "14786", "14793"], max: 100, exclut: /^\W*\S+\s*-?\s*huile|lubrifiant|plancher pelvien|musculation abdominale|type [ée]quitation|bandes? de r[ée]sistance|p[ée]dalier|mini[- ]?(v[ée]lo|bike)|rouleau d'entra[iî]nement|pour v[ée]lo de route|\btacx\b|\bkickr\b|pi[èe]ces? de rechange|courroie/i },
};
