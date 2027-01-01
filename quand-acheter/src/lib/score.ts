// Verdict « acheter maintenant ? » calculé à partir de l'historique du magasin de la fiche : relevés du site, plus les anciens prix publics
// retrouvés dans les archives (a: 1), ceux que la fiche montre aussi (jauge, courbe). La durée du suivi (« Suivi récent ») ne compte que nos relevés.
type Point = { d: string; p: number; s: number; a?: 1 };
export type Verdict = {
  label: "Bon moment" | "Prix normal" | "Attendre" | "Suivi récent" | "Prix bas" | "Prix haut" | "Meilleur prix" | "Moins cher ailleurs" | "Plus suivi" | "Indisponible" | "Encore en stock" | "Pas de prix du jour" | "Prix à confirmer";
  tone: "good" | "ok" | "wait" | "none";
  reason: string; current: number; min30: number; min90: number; minAll: number; max90: number; days: number; bas?: number;
  fakePromo: boolean; repere?: Repere;
};
// Même console bien moins chère dans un autre magasin (lib/console-modele) : le prix est au plus bas de son propre historique, mais loin du marché.
export type Repere = { modele: string; prix: number; chez: string; max: number };
// Prix jugé à la place du dernier prix du magasin de la fiche : l'offre en stock la moins chère d'un autre magasin, celle que la fiche montre en premier.
export type Ailleurs = { price: number; name: string; mag: string };
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" }), eur = (n: number) => EUR.format(n);
const mois = (d: string) => `${MOIS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
const since = (h: Point[], days: number) => {
  const t = Date.now() - days * 864e5;
  return h.filter((x) => new Date(x.d).getTime() >= t);
};
// plancher : plus bas relevé chez les autres magasins de la fiche (lib/offers, basTous). S'il est sous le plus bas du magasin de la fiche,
// l'avis se mesure à lui : sinon « Bon moment » ou « proche du plus bas » au-dessus d'un « plus bas relevé » affiché plus bas chez un autre magasin.
export function verdict(h: Point[], cat?: { bestMonths: number[]; name: string; plur?: string }, ailleurs?: Ailleurs, plancher?: number): Verdict {
  const own = h.some((x) => !x.a) ? h.filter((x) => !x.a) : h;
  const current = own.at(-1)!.p;
  const ps = (a: Point[]) => a.map((x) => x.p);
  const min30 = Math.min(current, ...ps(since(h, 30)));
  const min90 = Math.min(current, ...ps(since(h, 90)));
  const max90 = Math.max(current, ...ps(since(h, 90)));
  const minAll = Math.min(...ps(h));
  // Jours de nos propres relevés : avant 14, pas d'avis (les archives seules ne suffisent pas, voir early() dans data.ts).
  const days = Math.round((Date.now() - new Date(own[0].d).getTime()) / 864e5) + 1;
  // L'historique montré sur la fiche commence-t-il avant nos relevés (archives) ?
  const archive = h[0].a && h[0].d < own[0].d ? mois(h[0].d) : "";
  // « Fausse promo » : le prix a été remonté dans les 30 jours avant une baisse qui ne repasse pas sous le plus bas à 90 jours.
  const last30 = since(h, 30);
  const peak = Math.max(current, ...ps(last30));
  const fakePromo = !ailleurs && days >= 45 && peak > min90 * 1.08 && current < peak * 0.95 && current >= min90 * 1.02;
  const sous = plancher != null && plancher > 0 && plancher < minAll * 0.99, bas = sous ? plancher! : minAll;
  const base = { current, min30, min90, minAll, max90, days, fakePromo, ...(sous ? { bas } : {}) };
  const nextMonth = cat && cat.bestMonths.toSorted((a, b) => a - b).find((m) => m >= new Date().getMonth() + 1) || (cat && Math.min(...cat.bestMonths));
  if (days < 14) return { ...base, label: "Suivi récent", tone: "none",
    reason: `Avis dans ${14 - days} jour${14 - days > 1 ? "s" : ""}.` };
  // Prix jugé : celui du magasin de la fiche, ou l'offre moins chère (ou seule en stock) d'un autre magasin.
  const x = ailleurs?.price ?? current, ecart = Math.round((x / bas - 1) * 100);
  const pos = max90 <= bas ? 0 : (x - bas) / (max90 - bas);
  const a = ailleurs; /* sous un plancher d'un autre magasin, les phrases ne citent plus « chez le magasin de la fiche » */
  // Un prix qui n'a jamais bougé n'est pas une bonne affaire (sauf une autre offre nettement sous ce prix).
  const maxAll = Math.max(...ps(h));
  if (maxAll <= minAll * 1.02 && !(a && x < minAll * 0.98)) return { ...base, label: "Prix normal", tone: "ok",
    reason: a ? `${eur(x)} chez ${a.name}, au prix habituel.` : archive ? `Prix stable depuis ${archive}.` : `Prix stable depuis ${days} jours.` };
  // Un autre magasin sous le plus bas du magasin de la fiche : c'est un écart entre magasins, pas la preuve d'un bon moment dans le temps
  // (pack PS5 à 649,99 € chez DreamLand, jugé « Bon moment » face aux 999 € de Bol, 31/12/2026). L'avis le dit comme tel.
  if (a && x < minAll * 0.99) return { ...base, label: "Moins cher ailleurs", tone: "ok", reason: `${eur(x)} chez ${a.name}, sous le plus bas relevé chez ${a.mag} (${eur(minAll)}).` };
  if (sous && x > bas * 1.01) return pos <= 0.35 && ecart <= 5 ? { ...base, label: "Prix normal", tone: "ok", reason: `Proche du plus bas relevé (${ecart} % au-dessus).` }
    : { ...base, label: "Attendre", tone: "wait", reason: `Le prix est ${ecart} % au-dessus du plus bas relevé.` + (nextMonth ? ` Pour les ${cat!.plur ?? cat!.name.toLowerCase()}, la période la plus favorable est généralement ${MOIS[nextMonth - 1]}.` : "") };
  if (x <= minAll * 1.01) return { ...base, label: "Bon moment", tone: "good",
    reason: a ? (x < minAll ? `${eur(x)} chez ${a.name}, sous le plus bas relevé chez ${a.mag} (${eur(minAll)}).` : `${eur(x)} chez ${a.name}, au niveau du plus bas relevé chez ${a.mag}.`)
      : archive ? `Prix actuel au plus bas depuis le début du suivi (${archive}).` : `Prix actuel au plus bas depuis ${days} jours de suivi.` };
  if (pos <= 0.35) return { ...base, label: "Prix normal", tone: "ok",
    reason: a ? `${eur(x)} chez ${a.name}, proche du plus bas relevé chez ${a.mag} (${ecart} % au-dessus).` : `Proche du plus bas relevé (${ecart} % au-dessus).` };
  return { ...base, label: "Attendre", tone: "wait",
    reason: (a ? `${eur(x)} chez ${a.name}, ${ecart} % au-dessus du plus bas relevé.` : `Le prix est ${ecart} % au-dessus du plus bas relevé.`) +
      (nextMonth ? ` Pour les ${cat!.plur ?? cat!.name.toLowerCase()}, la période la plus favorable est généralement ${MOIS[nextMonth - 1]}.` : "") };
}
export const horsMarche = (v: Verdict, r: Repere): Verdict => ({ ...v, label: "Prix haut", tone: "wait", reason: `${r.modele} : ${eur(r.prix)} chez ${r.chez}.`, repere: r });
// Données de l'avis calculé à la publication (lib/data, juger), pour le refaire dans le navigateur avec le prix bol en direct.
// actuel : prix actuel de la fiche (lib/prix-actuel) ; bol ne compte que s'il le remplace (même règle qu'avecBol : en stock et moins cher, ou seul en stock).
export type Juge = { v: Verdict; h: Point[]; cat?: { bestMonths: number[]; name: string; plur?: string }; mag: string; actuel: { p: number; stock: boolean } };
// Avis refait avec le prix bol en direct, mêmes règles qu'à la publication (lib/data : juger, early, compare) :
// - 14 jours de relevés ou plus : le verdict de lib/score, avec bol comme offre jugée (« X € chez Bol, … ») ;
// - moins de 14 jours : « Moins cher ailleurs » si bol est au moins 5 % sous le dernier prix du magasin de la fiche ; sinon l'avis attend
//   (« Avis dans N jours ») quand il disait « Meilleur prix » ou « Indisponible », que bol contredit ; les autres avis restent.
// Un produit plus suivi (« Plus suivi ») ou un prix bol qui ne change pas le prix actuel ne changent rien.
export function rejuger(j: Juge, bol: { prix: number; nom: string } | null | undefined): Verdict {
  const { v } = j;
  if (!bol || !(bol.prix > 0) || v.label === "Plus suivi" || (v.repere && bol.prix > v.repere.max) || (j.actuel.stock && bol.prix >= j.actuel.p)) return v;
  if (v.days >= 14) return verdict(j.h, j.cat, { price: bol.prix, name: bol.nom, mag: j.mag }, v.bas);
  if (bol.prix <= v.current * 0.95) return { ...v, label: "Moins cher ailleurs", tone: "ok", reason: `${eur(bol.prix)} chez ${bol.nom}, soit ${Math.round((1 - bol.prix / v.current) * 100)} % de moins.`, fakePromo: false };
  const reste = 14 - v.days;
  if (v.label === "Meilleur prix" || v.label === "Indisponible") return { ...v, label: "Suivi récent", tone: "none", reason: `Avis dans ${reste} jour${reste > 1 ? "s" : ""}.`, fakePromo: false };
  return v;
}
// Fiche dont le magasin ne donne plus de prix (« Plus suivi ») : l'avis dit ce que le visiteur peut faire, sans juger le prix.
// En stock ailleurs : où et à combien (sinon l'avis contredisait le prix affiché juste dessous). Nulle part : le dernier prix connu, avec sa date.
export function sansSuivi(v: Verdict, mag: string, a: { p: number; name: string; stock: boolean }, jour: string): Verdict {
  if (v.label !== "Plus suivi") return v;
  return a.stock ? { ...v, label: "Encore en stock", reason: `${a.name} le vend ${eur(a.p)}. ${mag} ne le propose plus.` }
    : { ...v, label: "Pas de prix du jour", reason: `Dernier prix relevé : ${eur(a.p)} chez ${a.name}, le ${jour}.` };
}
// Phrase de l'avis sous le libellé : la première phrase de la raison ; pendant le suivi récent, la raison et les bons mois du rayon (suite).
export const phrase = (v: Pick<Verdict, "label" | "reason">, suite: string) => v.label === "Suivi récent" ? `${v.reason.replace(/\.$/, "")}. ${suite}` : v.reason.split(/(?<=\.) /)[0];
