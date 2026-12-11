// Rayons « Gros électroménager » alimentés par bol (format : voir config/bol.mjs).
export default {
  // bol : « Machines à laver » (bol.com/be/fr/l/machines-a-laver/11064/) ; on écarte les mini-machines et les lave-linge séchants (rayon à part).
  "lave-linge": { cats: ["11064"], max: 200, exclut: /\b(mini|portable|camping|semi-automatique)\b|s[ée]chant|essoreuse/i },
  // bol : « Sèche-linge » (bol.com/be/fr/l/seche-linge/11065/) ; on écarte les mini-sèche-linge de table et les séchoirs.
  "seche-linge": { cats: ["11065"], max: 160, exclut: /\b(mini|portable|camping)\b|s[ée]choir|essoreuse|[ée]tendoir/i },
  // bol : « Lave-linges séchants » (bol.com/be/fr/l/lave-linges-sechants/11066/), catégorie propre ; rayon maigre, deux pages.
  "lave-linge-sechants": { cats: ["11066"], max: 200 },
  // bol : « Lave-vaisselle encastrables » (bol.com/be/fr/l/lave-vaisselle-encastrables/18294/)
  //   et « Lave-vaisselles sur pied » (bol.com/be/fr/l/lave-vaisselles-sur-pied/18293/) ; les mini-lave-vaisselle (32077) sont laissés de côté.
  "lave-vaisselle": { cats: ["18294", "18293"], max: 120, exclut: /\bmini\b|comptoir|de table|r[ée]servoir d'eau/i },
  // bol : « Frigos congélateurs » (bol.com/be/fr/l/frigos-congelateurs/11060/)
  //   et « Frigos américains » (bol.com/be/fr/l/frigos-americains/18282/) ; la catégorie « Frigos » (11059) mêle mini-frigos et frigos de voiture.
  refrigerateurs: { cats: ["11060", "18282"], max: 160, exclut: /\b(mini|minibar|voiture|camping|12 ?v)\b|soins de la peau|maquillage/i },
  // bol : « Congélateurs » (bol.com/be/fr/l/congelateurs/11061/) : armoires, coffres, encastrables et de table ; on écarte les mini-congélateurs.
  congelateurs: { cats: ["11061"], max: 100, exclut: /\b(mini|minibar|voiture|camping|12 ?v)\b|mini-cong/i },
  // bol : « Fours encastrables » (bol.com/be/fr/l/fours-encastrables/18306/) ; on écarte les fours combinés micro-ondes, déjà au rayon micro-ondes (catégorie 18302).
  fours: { cats: ["18306"], max: 100, exclut: /micro-?ondes?\b/i },
  // bol : « Micro-ondes » (bol.com/be/fr/l/micro-ondes/18302/), autonomes et encastrables.
  "micro-ondes": { cats: ["18302"], max: 100 },
  // bol : « Cuisinières électriques » (bol.com/be/fr/l/cuisinieres-electriques/34044/)
  //   et « Cuisinières à gaz » (bol.com/be/fr/l/cuisinieres-a-gaz/34043/) ; la catégorie mère (11072) renvoyait aussi des câbles et radiateurs. Rayon maigre.
  cuisinieres: { cats: ["34044", "34043"], max: 100, exclut: /r[ée]chaud|camping|radiateur|\bc[âa]ble\b/i },
  // bol : « Plaques de cuisson encastrables » (bol.com/be/fr/l/plaques-de-cuisson-encastrables/18297/) ; les plaques portables (18296) sont exclues d'office.
  taques: { cats: ["18297"], max: 100, exclut: /\b(pose libre|portable|camping)\b|r[ée]chaud/i },
  // bol : « Hottes aspirantes » (bol.com/be/fr/l/hottes-aspirantes/44623/) ; on écarte filtres, ampoules et hottes de bureau (fumée de soudure).
  hottes: { cats: ["44623"], max: 100, exclut: /^\W*(filtres?|jeu de filtres|lot de|set de|kit|ampoules?|lampes?|\d+x? ?led)\b|hotte (mini|de bureau)|\bportable\b/i },
  // bol : « Caves à vin » (bol.com/be/fr/l/caves-a-vin/11062/), autonomes et encastrables ; on écarte les caves à cigares.
  "caves-a-vin": { cats: ["11062"], max: 100, exclut: /cigares?|humidor/i },
};
