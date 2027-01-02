// État d'un prix affiché, sans import : lu tel quel par tests/statut-prix.test.mjs. Les critères ne dépendent pas du magasin :
// une offre unique suivie depuis longtemps est fiable, deux magasins ne garantissent rien.
// - « indisponible » : pas en stock ;
// - « a-confirmer » : vu il y a plus de FRAIS jours, relevé moins de RELEVES jours, ou chute de plus de CHUTE sous son prix habituel vue moins de RELEVES jours.
//   Un tel prix se montre, mais ne fait ni « dès … », ni écart, ni « Bon moment », ni record ;
// - « unique » : une seule offre en stock, confirmée ; « plusieurs » : au moins deux offres en stock, dont celle-ci, confirmée.
// Une vraie baisse (même forte) relevée RELEVES jours de suite est confirmée : la règle des promotions n'est pas assouplie, elle est seulement retardée.
export type Statut = "indisponible" | "a-confirmer" | "unique" | "plusieurs";
export type Raison = "ancien" | "peu-de-releves" | "chute-recente" | null;
export const FRAIS = 2, RELEVES = 3, CHUTE = 0.35;
type Point = { d: string; p: number };
export type Entree = { stock: boolean; age: number; jours: number; prix: number; offres: number; historique: Point[]; annonce?: boolean };
const mediane = (l: number[]) => { const s = l.toSorted((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };
// Jours distincts au prix du jour, en fin d'historique (à 0,5 % près) et prix habituel d'avant.
export function chute(prix: number, h: Point[]): { jours: number; avant: number } {
  const memes = (x: number) => Math.abs(x / prix - 1) <= 0.005; let i = h.length; while (i > 0 && memes(h[i - 1].p)) i--;
  return { jours: new Set(h.slice(i).map((x) => x.d.slice(0, 10))).size, avant: mediane(h.slice(0, i).map((x) => x.p)) };
}
export function statut(e: Entree): { statut: Statut; raison: Raison } {
  if (!e.stock) return { statut: "indisponible", raison: null };
  if (e.age > FRAIS) return { statut: "a-confirmer", raison: "ancien" };
  if (e.jours < RELEVES) return { statut: "a-confirmer", raison: "peu-de-releves" };
  const c = chute(e.prix, e.historique);
  // annonce : prix égal à celui que le marchand a annoncé par écrit, entre ses dates (config/soldes-annonces.mjs). Ne lève que cette raison.
  if (!e.annonce && Number.isFinite(c.avant) && e.prix < c.avant * (1 - CHUTE) && c.jours < RELEVES) return { statut: "a-confirmer", raison: "chute-recente" };
  return { statut: e.offres > 1 ? "plusieurs" : "unique", raison: null };
}
