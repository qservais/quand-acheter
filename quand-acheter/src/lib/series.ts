// Couleur et repère de chaque magasin dans le graphique de prix : trait, points, étiquette, infobulle et tableau prennent les mêmes.
// Six teintes contrôlées deux à deux (daltonisme compris) sur le fond gris du graphique. Ni le vert ni le rouge du site : ils disent l'avis, pas un magasin.
// La forme du repère double la couleur : deux magasins restent distincts sans elle.
const TEINTES = ["#257de0", "#e0590f", "#00967a", "#c98a00", "#e2609a", "#6a4ce2", "#0d0d0d", "#7a4a2b"];
// Place préférée d'un magasin : la même d'une fiche à l'autre. bol garde toujours la première (son prix peut arriver en direct, après les autres).
const PLACE: Record<string, number> = { bol: 0, coolblue: 1, conrad: 2, joybuy: 3, lego: 3, dreamland: 4, vandenborre: 5, brickworld: 5 };
export type Style = { c: string; f: number };
export function styles(ids: string[]): Map<string, Style> {
  const m = new Map<string, Style>(), pris = new Set<number>([0]), l = [...new Set(ids)];
  const pose = (id: string, k: number) => { pris.add(k); m.set(id, { c: TEINTES[k], f: k % 4 }); };
  if (l.includes("bol")) pose("bol", 0);
  // Seul sur le graphique : sa teinte préférée, sinon la première.
  if (l.length === 1) { pose(l[0], PLACE[l[0]] ?? 0); return m; }
  for (const id of l) if (!m.has(id) && PLACE[id] !== undefined && !pris.has(PLACE[id])) pose(id, PLACE[id]);
  for (const id of l) if (!m.has(id)) { const k = TEINTES.findIndex((_, i) => !pris.has(i)); pose(id, k < 0 ? TEINTES.length - 1 : k); }
  return m;
}
