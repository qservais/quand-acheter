// Prix « actuel » d'une fiche, le même partout : jauge, phrase d'introduction de l'évolution du prix, en-tête et légende du graphique,
// et avis quand le prix bol arrive en direct (components/Avis.tsx). C'est l'offre en stock la moins chère, tous magasins (la première de
// « Où l'acheter », lib/offers) ; sans stock nulle part, le dernier prix du magasin de la fiche.
// Sans import de data.ts (lecture de fichiers) : utilisable dans le navigateur et par node --test (tests/prix-actuel.test.mjs).
// L'avis refait avec le prix bol en direct (rejuger) et sa phrase sont dans lib/score, avec le verdict.
export type Actuel = { p: number; name: string; date: string; stock: boolean; own: boolean };
export type BolDirect = { prix: number; nom: string };
type Offre = { price: number; name: string; date: string; stock: boolean; own?: boolean };
export function prixActuel(list: Offre[], dernier: { p: number; name: string; date: string }): Actuel {
  // Tri stable : à prix égal, l'ordre de la liste (partenaire, puis magasin de la fiche) est gardé.
  const o = list.filter((x) => x.stock).sort((a, b) => a.price - b.price)[0];
  return o ? { p: o.price, name: o.name, date: o.date, stock: true, own: !!o.own } : { ...dernier, stock: false, own: true };
}
// Le prix bol en direct devient le prix actuel s'il est en stock et moins cher que tout ce que la fiche montrait en stock (ou s'il est le seul en stock).
// Plus cher, il peut rester en tête de la barre d'achat (partenaire, lib/vitrine), mais la jauge et l'avis gardent le moins cher.
export function avecBol(a: Actuel, bol: BolDirect | null | undefined, jour: string): Actuel {
  return bol && bol.prix > 0 && (!a.stock || bol.prix < a.p) ? { p: bol.prix, name: bol.nom, date: jour, stock: true, own: false } : a;
}
// Offre qui dit « le moins cher », « dès » et « indisponible » partout sur le site (lib/offers, best) : la moins chère en stock, tous magasins.
// À prix égal, l'ordre de la liste est gardé (le partenaire d'abord) ; sans stock nulle part, la première de la liste.
// La liste, elle, reste triée « rémunéré d'abord » : c'est l'ordre du bouton d'achat, pas celui des prix.
export const moinsChere = <T extends { price: number; stock: boolean }>(list: T[]): T => list.filter((x) => x.stock).sort((a, b) => a.price - b.price)[0] ?? list[0];
