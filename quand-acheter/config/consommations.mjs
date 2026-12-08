// Consommation moyenne des gros appareils, en kWh par an (toujours affichée « en moyenne »).
// Source : CallMePower (Selectra), « Quelle est la consommation réelle des électroménagers ? », lu le 8 décembre 2026 :
//   machine à laver A+++ 200 cycles/an 180 kWh ; séchoir A+++ 100 cycles/an 200 kWh ; lave-vaisselle A+++ 5 fois/semaine 220 kWh ;
//   frigo combiné A+ 150 à 190 kWh (190 retenu) ; congélateur 180 à 250 kWh selon Energuide, cité par la même page (215 retenu, le milieu).
//   https://callmepower.be/fr/energie/guides/consommation/electromenagers
// Les clés sont les rayons du site ; « nom » sert dans les phrases (« un lave-linge consomme… »).
export const KWH = {
  "lave-linge": { kwh: 180, nom: "un lave-linge" },
  "seche-linge": { kwh: 200, nom: "un sèche-linge" },
  "lave-vaisselle": { kwh: 220, nom: "un lave-vaisselle" },
  "refrigerateurs": { kwh: 190, nom: "un réfrigérateur combiné" },
  "congelateurs": { kwh: 215, nom: "un congélateur" },
};
// Prix moyen de l'électricité pour un ménage belge, toutes taxes comprises : 35,8 € les 100 kWh (Eurostat, premier semestre 2026,
// ménages de 2 500 à 4 999 kWh/an), repris par Selectra le 19 novembre 2026 :
//   https://selectra.be/fr/energie/actualites/electricite-prix-belgique-europe-eurostat
export const PRIX_KWH = 0.358;
export const SOURCES_CONSO = [
  { name: "CallMePower, consommation des électroménagers", url: "https://callmepower.be/fr/energie/guides/consommation/electromenagers" },
  { name: "Selectra, prix de l’électricité (Eurostat, 1er semestre 2026)", url: "https://selectra.be/fr/energie/actualites/electricite-prix-belgique-europe-eurostat" },
];
