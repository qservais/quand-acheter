// Prix soldés annoncés par écrit par un marchand partenaire, entre leurs dates incluses. Ne rien écrire ici avant la date de début : le dépôt est public.
// Le site n'affiche jamais ce prix : il montre celui qu'il a relevé. L'annonce sert à deux choses :
// - faire passer ces produits en tête de /soldes/ (src/lib/soldes-selection.ts), seulement si la baisse est bien relevée ;
// - confirmer dès le premier jour une forte chute relevée au prix annoncé (src/lib/prix-fiable.ts, statutDe), sans attendre trois relevés.
// Forme : { id: "coolblue-123456", prix: 99, du: "2027-01-02", au: "2027-01-31" }.
// Coolblue (Awin 85165), e-mail du service affiliation reçu le 1er janvier 2027 : soldes d'hiver, du 2 au 31 janvier 2027.
/** @type {{ id: string, prix: number, du: string, au: string }[]} */
export const ANNONCES = [[959385, 579], [978550, 329], [978402, 199], [975453, 799], [974228, 269], [983082, 329], [983079, 359]]
  .map(([n, prix]) => ({ id: `coolblue-${n}`, prix, du: "2027-01-02", au: "2027-01-31" }));
// Prix relevé égal au prix annoncé (à 0,5 % près), pendant la période annoncée.
export const annonce = (id, prix, jour, l = ANNONCES) => l.some((x) => x.id === id && x.du <= jour && jour <= x.au && Math.abs(prix / x.prix - 1) <= 0.005);
// Produits annoncés dont la période est en cours.
export const enCours = (jour, l = ANNONCES) => l.filter((x) => x.du <= jour && jour <= x.au).map((x) => x.id);
