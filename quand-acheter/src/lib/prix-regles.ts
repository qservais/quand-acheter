// Règles de comparaison de prix dans le temps, sans import : lues telles quelles par tests/soldes-cohortes.test.mjs.
type Pt = { d: string; p: number };
const avant = (d: string, jours: number) => new Date(Date.parse(d) - jours * 864e5).toISOString().slice(0, 10);
// Prix du jour contre le plus bas relevé dans les 30 jours qui précèdent (pas le prix le plus haut, pas un prix barré).
// complet : l'historique commence avant la fenêtre et compte au moins 14 jours relevés dedans, le plus bas est bien celui des 30 jours ; sinon ce n'est que
// le plus bas relevé depuis « depuis », et aucun titre ne peut dire « 30 jours » (31/12/2026 : « Déjà sous leur plus bas des 30 jours » au-dessus de fiches suivies depuis 15 à 24 jours).
export function fenetre30(h: Pt[]): { prix: number; bas: number; depuis: string; off: number; complet: boolean } | null {
  const cur = h.at(-1); if (!cur) return null;
  const lim = avant(cur.d, 30), l = h.filter((x) => x.d >= lim && x.d < cur.d); if (!l.length) return null;
  const bas = Math.min(...l.map((x) => x.p));
  return { prix: cur.p, bas, depuis: l[0].d, off: 1 - cur.p / bas, complet: h[0].d <= lim && new Set(l.map((x) => x.d)).size >= 14 };
}
// Changement depuis le relevé précédent. deja : le produit était déjà à ce prix (ou moins) dans les 30 jours d'avant ; la baisse est alors un retour après une hausse,
// pas un nouveau prix bas (tapis de course à −56 % classé « Prix normal », 30/12/2026).
export function mouvement(h: Pt[]): { from: number; to: number; deja: Pt | null } {
  const to = h.at(-1)?.p ?? 0, from = h.at(-2)?.p ?? 0, lim = h.length ? avant(h.at(-1)!.d, 30) : "";
  const deja = h.slice(0, -2).filter((x) => x.d >= lim && x.p <= to * 1.005).at(-1);
  return { from, to, deja: deja ? { d: deja.d, p: deja.p } : null };
}
