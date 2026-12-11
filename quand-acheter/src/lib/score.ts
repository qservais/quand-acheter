// Verdict « acheter maintenant ? » calculé à partir de l'historique du magasin de la fiche : relevés du site, plus les anciens prix publics
// retrouvés dans les archives (a: 1), ceux que la fiche montre aussi (jauge, courbe). La durée du suivi (« Suivi récent ») ne compte que nos relevés.
type Point = { d: string; p: number; s: number; a?: 1 };
export type Verdict = {
  label: "Bon moment" | "Prix normal" | "Attendre" | "Suivi récent" | "Prix bas" | "Prix haut" | "Meilleur prix" | "Moins cher ailleurs" | "Plus suivi" | "Indisponible";
  tone: "good" | "ok" | "wait" | "none";
  reason: string; current: number; min30: number; min90: number; minAll: number; max90: number; days: number;
  fakePromo: boolean;
};
// Prix jugé à la place du dernier prix du magasin de la fiche : l'offre en stock la moins chère d'un autre magasin, celle que la fiche montre en premier.
export type Ailleurs = { price: number; name: string; mag: string };
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" }), eur = (n: number) => EUR.format(n);
const mois = (d: string) => `${MOIS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
const since = (h: Point[], days: number) => {
  const t = Date.now() - days * 864e5;
  return h.filter((x) => new Date(x.d).getTime() >= t);
};
export function verdict(h: Point[], cat?: { bestMonths: number[]; name: string }, ailleurs?: Ailleurs): Verdict {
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
  const base = { current, min30, min90, minAll, max90, days, fakePromo };
  const nextMonth = cat && cat.bestMonths.toSorted((a, b) => a - b).find((m) => m >= new Date().getMonth() + 1) || (cat && Math.min(...cat.bestMonths));
  if (days < 14) return { ...base, label: "Suivi récent", tone: "none",
    reason: `Avis dans ${14 - days} jour${14 - days > 1 ? "s" : ""}.` };
  // Prix jugé : celui du magasin de la fiche, ou l'offre moins chère (ou seule en stock) d'un autre magasin.
  const x = ailleurs?.price ?? current, a = ailleurs, ecart = Math.round((x / minAll - 1) * 100);
  const pos = max90 === minAll ? 0 : (x - minAll) / (max90 - minAll);
  // Un prix qui n'a jamais bougé n'est pas une bonne affaire (sauf une autre offre nettement sous ce prix).
  const maxAll = Math.max(...ps(h));
  if (maxAll <= minAll * 1.02 && !(a && x < minAll * 0.98)) return { ...base, label: "Prix normal", tone: "ok",
    reason: a ? `${eur(x)} chez ${a.name}, au prix habituel.` : archive ? `Prix stable depuis ${archive}.` : `Prix stable depuis ${days} jours.` };
  if (x <= minAll * 1.01) return { ...base, label: "Bon moment", tone: "good",
    reason: a ? (x < minAll ? `${eur(x)} chez ${a.name}, sous le plus bas relevé chez ${a.mag} (${eur(minAll)}).` : `${eur(x)} chez ${a.name}, au niveau du plus bas relevé.`)
      : archive ? `Prix actuel au plus bas depuis le début du suivi (${archive}).` : `Prix actuel au plus bas depuis ${days} jours de suivi.` };
  if (pos <= 0.35) return { ...base, label: "Prix normal", tone: "ok",
    reason: a ? `${eur(x)} chez ${a.name}, proche du plus bas relevé (${ecart} % au-dessus).` : `Proche du plus bas relevé (${ecart} % au-dessus).` };
  return { ...base, label: "Attendre", tone: "wait",
    reason: (a ? `${eur(x)} chez ${a.name}, ${ecart} % au-dessus du plus bas relevé.` : `Le prix est ${ecart} % au-dessus du plus bas relevé.`) +
      (nextMonth ? ` Pour les ${cat!.name.toLowerCase()}, la période la plus favorable est généralement ${MOIS[nextMonth - 1]}.` : "") };
}
