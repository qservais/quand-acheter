// Soldes en France (arrêté du 27 mai 2019) : calcul sans dépendance, lu par src/lib/france.ts et, sur la variante France (scripts/france.mjs), par src/lib/events.ts.
const iso = (d: Date) => d.toISOString().slice(0, 10), at = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const plus = (d: Date, j: number) => new Date(+d + j * 864e5);
export const mercredis = (y: number, m: number) => { const out: Date[] = []; for (let d = 1; d <= 31; d++) { const x = at(y, m, d); if (x.getUTCMonth() !== m - 1) break; if (x.getUTCDay() === 3) out.push(x); } return out; };
// Soldes de quatre semaines. Hiver : 2e mercredi de janvier à 8 h, le 1er si le 2e tombe après le 12. Été : dernier mercredi de juin, l'avant-dernier s'il tombe après le 28.
export function soldesFr(y: number) {
  const j = mercredis(y, 1), h = j[1].getUTCDate() > 12 ? j[0] : j[1], w = mercredis(y, 6), e0 = w.at(-1)!, e = e0.getUTCDate() > 28 ? w.at(-2)! : e0;
  return [{ id: "hiver", from: iso(h), to: iso(plus(h, 27)) }, { id: "ete", from: iso(e), to: iso(plus(e, 27)) }];
}
