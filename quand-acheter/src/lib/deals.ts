import { live, inStock, deal, withVerdict, type Deal } from "./data";
// Baisses vérifiables : prix au plus bas connu et nettement sous le prix médian. Une couleur par modèle.
const stem = (n: string) => n.split(" ").slice(0, 4).join(" ").toLowerCase();
export const deals = live().filter((p) => p.image && inStock(p)).map((p) => ({ p: withVerdict(p), d: deal(p, 2) }))
  .filter((x): x is { p: ReturnType<typeof withVerdict>; d: Deal } => !!x.d && x.p.v.current <= x.d.low && x.d.off >= 0.05)
  .sort((a, b) => b.d.off - a.d.off).filter((x, i, all) => all.findIndex((y) => stem(y.p.name) === stem(x.p.name) && y.p.v.current === x.p.v.current) === i);
// Changements depuis le relevé précédent.
export const moves = live().filter((p) => p.image && inStock(p)).map((p) => { const h = p.history.filter((x) => !x.a); return { p: withVerdict(p), from: h.at(-2)?.p ?? 0, to: h.at(-1)?.p ?? 0 }; })
  .filter((x) => x.from > 0 && x.to <= x.from * 0.97).sort((a, b) => a.to / a.from - b.to / b.from);
