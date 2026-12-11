// Pays des pages construites : "BE" pour quandacheter.com (et wanneerkopen.com), "FR" pour la variante /fr/ (scripts/france.mjs, france/patchs.mjs).
// Fichier sans import : src/lib/data.ts le lit sans boucle (src/lib/pays.ts importe data.ts).
export type Pays = "BE" | "FR";
export const PAYS: Pays = "BE";
