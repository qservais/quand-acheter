// Phrase-réponse des pages « Quand acheter » : date, prix le plus bas en stock et magasin, plus bas de la famille et écart. Rien que des données de la page,
// aucune saison. Sans import : lue telle quelle par tests/reponse-prix.test.mjs. Prix et dates arrivent déjà écrits (eur, date) ; ratio = prix du jour / plus bas.
// Au-delà d'ANORMAL fois le plus bas connu de la famille, un prix ne fait pas un « dès … » (page, accroche) et la phrase le dit.
export const ANORMAL = 1.5;
export type Reponse = { un: string; jour: string; offre?: { prix: string; magasin: string; modele: string }; isolee?: { prix: string; magasin: string };
  plancher?: { prix: string; jour: string; archive: boolean; ratio?: number; autre?: string }; dernier?: { prix: string; magasin: string; modele: string; jour: string }; enStock?: number };
export function reponse({ un, jour, offre, isolee, plancher, dernier, enStock }: Reponse): string {
  if (!offre && !dernier) return "";
  const tete = offre ? `Au ${jour}, le prix neuf le plus bas en stock en Belgique pour ${un} est ${offre.prix} chez ${offre.magasin} (${offre.modele}).`
    : `Au ${jour}, QuandAcheter ne relève, en neuf, aucune offre fiable en stock chez les magasins suivis pour ${un}. Dernier prix relevé : ${dernier!.prix} chez ${dernier!.magasin} (${dernier!.modele}), le ${dernier!.jour}.`;
  const note = offre && isolee ? ` Une annonce isolée, écartée, démarre à ${isolee.prix} chez ${isolee.magasin}.` : "";
  // Un plus bas au-dessus du prix du jour ne se dit pas (lib/offers, plusBas) ; un prix d'archive n'est pas un relevé du site.
  const k = offre ? plancher?.ratio : undefined, pc = k === undefined ? 0 : Math.round((k - 1) * 100);
  // Sans plus bas à citer, la phrase garde un second chiffre de la page : le nombre de fiches en stock (« En stock »).
  if (!plancher || pc < 0) return tete + note + (offre && enStock ? ` Nombre de fiches produit en stock dans la famille : ${enStock}.` : "");
  const bas = plancher.archive ? ` Le plus bas prix connu pour la famille est ${plancher.prix} (archive du ${plancher.jour})` : ` Le plus bas prix relevé pour la famille est ${plancher.prix} le ${plancher.jour}`;
  // Jugé « anormalement haut » seulement face à l'un de nos relevés : une archive ancienne (PS5 à 349 € en novembre 2025) ne suffit pas à qualifier le prix conseillé du jour.
  const haut = k !== undefined && k > ANORMAL ? (plancher.archive ? "" : ", un prix anormalement haut par rapport au plus bas relevé") : "";
  // Le plus bas de la famille appartient à un autre modèle que l'offre du jour : un repère, sans écart ni jugement (PS5 : pack à 649,99 € contre 538 € d'une console seule de 2024).
  if (offre && plancher.autre) return `${tete}${note}${bas}, pour un autre modèle (${plancher.autre}) : il ne se compare pas au prix du jour.`;
  return tete + note + bas + (k === undefined ? "." : pc < 1 ? " : le prix du jour est à ce niveau." : ` : le prix du jour est ${pc} % au-dessus${haut}.`);
}
// Phrase-réponse des pages de rayon (« Quand acheter une TV ? ») : d'abord la réponse à « quand », avec le calendrier des périodes de promotion du rayon
// (lib/when, periods), dit comme un repère habituel et jamais comme une mesure ; puis la mesure datée de nos relevés (fiches en stock, au plus bas après une baisse).
// Le nom d'une période s'écrit en minuscules dans la phrase, sauf un nom propre (« Black Friday »).
export type ReponseRayon = { un: string; periodes: { mois: string; nom: string }[]; jour: string; enStock: number; bas: number; belgique?: boolean };
export function reponseRayon({ un, periodes, jour, enStock, bas, belgique }: ReponseRayon): string {
  const l = periodes.map((p) => `${p.mois} (${p.nom.replace(/^(?!Black )\p{Lu}/u, (x) => x.toLowerCase())})`), lieu = belgique ? " en Belgique" : "";
  const quand = !l.length ? "" : l.length === 1 ? `La période habituellement favorable pour acheter ${un} est ${l[0]} : un repère habituel, pas encore mesuré par nos relevés. `
    : `Les périodes habituellement favorables pour acheter ${un} sont ${l.slice(0, -1).join(", ")} et ${l.at(-1)} : un repère habituel, pas encore mesuré par nos relevés. `;
  return quand + (bas > 1 ? `Au ${jour}, ${bas} des ${enStock} fiches en stock chez les magasins suivis${lieu} sont à leur plus bas prix relevé après une baisse.`
    : bas === 1 ? `Au ${jour}, une des ${enStock} fiches en stock chez les magasins suivis${lieu} est à son plus bas prix relevé après une baisse.`
    : `Au ${jour}, nos relevés comptent ${enStock} fiches en stock chez les magasins suivis${lieu}.`);
}
// Description d'une page (155 signes au plus) : les phrases dans l'ordre de priorité, chacune gardée entière si elle tient encore, sinon laissée de côté.
// Rien n'est coupé au milieu d'un mot ni d'un prix. Une entrée peut proposer plusieurs écritures, de la plus complète à la plus courte : la première qui tient.
export const DESC_MAX = 155;
export const tenir = (phrases: (string | string[])[], max = DESC_MAX): string => phrases.reduce<string>((t, p) => { const x = [p].flat().find((y) => y && t.length + (t ? 1 : 0) + y.length <= max); return x ? (t ? `${t} ${x}` : x) : t; }, "");
// Phrases d'une description déjà écrite (facings de rayon) : coupe après un point suivi d'une majuscule ou d'un chiffre (« … (repère habituel). 576 téléviseurs… »),
// jamais après un mois abrégé (« 22 déc. dès 219 € », « 7 déc. 2026 ») ni dans un prix (« 1 299,99 € »).
export const enPhrases = (t: string): string[] => t.split(/(?<=[.?!])(?<!\b(?:janv|févr|avr|juil|sept|oct|nov|déc|jan|feb|mrt|apr|jun|jul|aug|sep|okt|dec)\.) (?=[\p{Lu}\d])/u);
