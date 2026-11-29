// Verdict « acheter maintenant ? » calculé uniquement à partir de l'historique réellement relevé.
type Point = { d: string; p: number; s: number };
export type Verdict = {
  label: "Bon moment" | "Prix correct" | "Attendre" | "Historique trop court";
  tone: "good" | "ok" | "wait" | "none";
  reason: string; current: number; min30: number; min90: number; minAll: number; max90: number; days: number;
  fakePromo: boolean;
};
const since = (h: Point[], days: number) => {
  const t = Date.now() - days * 864e5;
  return h.filter((x) => new Date(x.d).getTime() >= t);
};
export function verdict(h: Point[], cat?: { bestMonths: number[]; name: string }): Verdict {
  const current = h.at(-1)!.p;
  const ps = (a: Point[]) => a.map((x) => x.p);
  const min30 = Math.min(...ps(since(h, 30)));
  const min90 = Math.min(...ps(since(h, 90)));
  const max90 = Math.max(...ps(since(h, 90)));
  const minAll = Math.min(...ps(h));
  const days = Math.round((Date.now() - new Date(h[0].d).getTime()) / 864e5) + 1;
  // « Fausse promo » : le prix a été remonté dans les 30 jours avant une baisse qui ne repasse pas sous le plus bas à 90 jours.
  const last30 = since(h, 30);
  const peak = Math.max(...ps(last30));
  const fakePromo = days >= 45 && peak > min90 * 1.08 && current < peak * 0.95 && current >= min90 * 1.02;
  const base = { current, min30, min90, minAll, max90, days, fakePromo };
  const nextMonth = cat?.bestMonths.map((m) => m).find((m) => m >= new Date().getMonth() + 1) ?? cat?.bestMonths[0];
  if (days < 14) return { ...base, label: "Historique trop court", tone: "none",
    reason: `Suivi depuis ${days} jour(s). Le verdict sera disponible après 2 semaines de relevés.` };
  const pos = max90 === minAll ? 0 : (current - minAll) / (max90 - minAll);
  if (current <= minAll * 1.01) return { ...base, label: "Bon moment", tone: "good", reason: "Prix actuel au plus bas jamais relevé." };
  if (pos <= 0.35) return { ...base, label: "Prix correct", tone: "ok", reason: `Proche du plus bas relevé (${Math.round((current / minAll - 1) * 100)} % au-dessus).` };
  return { ...base, label: "Attendre", tone: "wait",
    reason: `Le prix est ${Math.round((current / minAll - 1) * 100)} % au-dessus du plus bas relevé.` +
      (nextMonth ? ` Pour les ${cat!.name.toLowerCase()}, la période la plus favorable est généralement ${["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][nextMonth - 1]}.` : "") };
}
