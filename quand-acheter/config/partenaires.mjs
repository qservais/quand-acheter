// Carte « Bon à savoir » : des partenaires hors shopping (énergie, mazout, crédit…), montrés seulement là où ils aident.
// Une seule carte par page, jamais au-dessus du prix ni du verdict. Le choix : src/lib/partenaires.mjs (vérifié par scripts/test-partenaires.mjs).
//
// Champs d'une offre :
//   id, marchand (compté dans le pilote), type: "energie" | "combustible" | "credit" | "placement"
//   lien : lien affilié. VIDE = en attente d'acceptation : rien n'est affiché sur le site (aperçu seulement avec next dev).
//   du / au : dates incluses. priorite : la plus haute gagne ; à égalité, une offre par jour à tour de rôle.
//   contextes : { pages: ["combustible"], rayons: ["lave-linge"], guides: ["consommation-electromenager"] }
//   Bannière animée (même dessin que les bannières du site) : accroche (le gros chiffre) et sous (sa légende), etiquette (commence
//   par « Partenaire »), titre, texte (une ligne), image (illustration 220 × 170 dans public/bannieres/), bouton.
//   Dans accroche, sous, titre et texte : {kwh} et {euros} (config/consommations.mjs, rayon de la page), {appareil} / {Appareil}, {prix} (mazout du jour).
//   Une valeur absente sur la page = pas de carte.
//   mentions : OBLIGATOIRES pour "credit" et "placement" (sinon la carte n'est jamais montrée).
//     Crédit : « Attention, emprunter de l'argent coûte aussi de l'argent. » + l'exemple représentatif (montant, durée, taux débiteur fixe,
//     TAEG, montant total dû) repris tel quel du matériel officiel du partenaire. Placement : l'avertissement de risque de perte en capital.
// Campagnes Daisycon demandées le 8 décembre 2026 (en attente) : Mega, Frank Energie, Octa+ (13035).
// Mozzeno (crédit, 14114) a refusé le média le 8 décembre 2026 : retiré. Pour un autre crédit, reprendre le type "credit" avec ses mentions.
const ELECTROMENAGER = ["lave-linge", "seche-linge", "lave-vaisselle", "refrigerateurs", "congelateurs"];
/** @type {import("../src/lib/partenaires.mjs").Offre[]} */
export const OFFRES = [
  { id: "mega", marchand: "Mega", type: "energie", lien: "", du: "2026-12-08", au: "2027-12-31", priorite: 1,
    contextes: { rayons: ELECTROMENAGER, guides: ["consommation-electromenager"] },
    accroche: "{kwh} kWh", sous: "par an, en moyenne", etiquette: "Partenaire · Électricité", image: "/bannieres/electricite.svg",
    titre: "{Appareil} coûte près de {euros} d’électricité par an",
    texte: "Le prix de votre kWh compte autant que l’étiquette énergie.",
    bouton: "Voir les tarifs Mega" },
  { id: "frank", marchand: "Frank Energie", type: "energie", lien: "", du: "2026-12-08", au: "2027-12-31", priorite: 1,
    contextes: { rayons: ELECTROMENAGER, guides: ["consommation-electromenager"] },
    accroche: "{kwh} kWh", sous: "par an, en moyenne", etiquette: "Partenaire · Électricité", image: "/bannieres/electricite.svg",
    titre: "Lancez {appareil} quand le kWh est le moins cher",
    texte: "Avec un tarif dynamique, le prix change d’heure en heure.",
    bouton: "Découvrir Frank Energie" },
  { id: "octa", marchand: "Octa+", type: "combustible", lien: "", du: "2026-12-08", au: "2027-12-31", priorite: 1,
    contextes: { pages: ["combustible"], rayons: ["chauffages", "poeles"] },
    accroche: "{prix}", sous: "prix maximum du jour", etiquette: "Partenaire · Mazout", image: "/bannieres/mazout.svg",
    titre: "Votre mazout livré partout en Belgique, prix du jour en ligne",
    texte: "Comparez-le au prix maximum officiel avant de commander.",
    bouton: "Voir le prix Octa+" },
];
