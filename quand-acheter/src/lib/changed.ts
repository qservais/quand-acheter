import { live, type Product } from "./data";
import { offers } from "./offers";
// Jour du dernier vrai changement d'une fiche : prix ou stock, chez nous ou chez un autre magasin.
const memo = new Map<string, string>();
export function changed(p: Product): string {
  const k = memo.get(p.id); if (k) return k;
  let d = p.history[0].d; for (let i = 1; i < p.history.length; i++) if (p.history[i].p !== p.history[i - 1].p || p.history[i].s !== p.history[i - 1].s) d = p.history[i].d;
  if (p.firstSeen > d) d = p.firstSeen;
  for (const o of offers(p)) for (const [x] of o.pts ?? []) if (x > d) d = x;
  memo.set(p.id, d); return d;
}
export const latest = (ps: Product[]) => ps.reduce<string | undefined>((m, p) => { const d = changed(p); return !m || d > m ? d : m; }, undefined);
export const latestAll = () => latest(live());
