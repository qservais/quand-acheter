// Fiche dont le magasin ne donne plus de prix depuis 10 jours, alors qu'un autre magasin affilié vend le même code-barres : elle continue chez lui.
// Jusqu'au 1/01/2027 elle sortait des rayons, de la recherche et des « dès … » : 377 produits en vente cachés en Belgique, dont la Switch 2 à 499,99 €.
// L'adresse de la page ne change pas. L'historique devient celui du repreneur seul (jamais deux magasins mêlés) ; l'ancien reste une courbe à part (avant).
// Sans import : lu tel quel par tests/reprise.test.mjs.
type Point = { d: string; p: number; s: number; a?: 1 };
export type Avant = { merchant: string; history: Point[]; lastSeen: string };
type Fiche = { merchant: string; url: string; lastSeen: string; history: Point[]; seenAt?: string; doubt?: number; doubtDay?: string; avant?: Avant };
export type OffreBrute = { u: string; n?: string; p: number; s: number; d: string; h?: [string, number][] };
const J = 864e5, MUETTE = 10, FRAIS = 3;
export function repreneur(p: Fiche, offres: Record<string, OffreBrute> | undefined, maintenant: number, permis: (id: string) => boolean): [string, OffreBrute] | null {
  if (!offres || maintenant - Date.parse(p.lastSeen) <= MUETTE * J) return null;
  return Object.entries(offres).filter(([id, o]) => id !== p.merchant && o.s === 1 && o.p > 0 && maintenant - Date.parse(o.d) < FRAIS * J && permis(id)).sort((a, b) => a[1].p - b[1].p)[0] ?? null;
}
// Une offre ne garde que ses changements de prix : les trois derniers jours où le prix a été revu sont rendus, comme dans prix-fiable.ts.
function points(o: OffreBrute): Point[] {
  const l: Point[] = (o.h ?? []).map(([d, p]) => ({ d, p, s: 1 })), f = l.at(-1);
  if (!f || f.p !== o.p) return [...l.filter((x) => x.d < o.d), { d: o.d, p: o.p, s: 1 }];
  for (let k = 2; k >= 0; k--) { const d = new Date(Date.parse(o.d) - k * J).toISOString().slice(0, 10); if (d > f.d) l.push({ d, p: o.p, s: 1 }); }
  return l;
}
export function reprendre<T extends Fiche>(p: T, offres: Record<string, OffreBrute> | undefined, maintenant: number, permis: (id: string) => boolean, adresse: (o: OffreBrute) => string = (o) => o.u): T {
  const r = repreneur(p, offres, maintenant, permis); if (!r) return p; const [id, o] = r;
  return { ...p, merchant: id, url: adresse(o), lastSeen: o.d, seenAt: undefined, doubt: undefined, doubtDay: undefined, history: points(o), avant: { merchant: p.merchant, history: p.history, lastSeen: p.lastSeen } };
}
