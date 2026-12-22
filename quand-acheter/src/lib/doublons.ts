// Deux fiches pour une même adresse (un relevé peut en recréer une) : une seule est publiée, toujours la même pour les mêmes données.
type Fiche = { id: string; slug: string; lastSeen: string; seenAt?: string };
// La plus récemment relevée gagne ; à égalité, le plus petit id.
const devant = (a: Fiche, b: Fiche) => a.lastSeen !== b.lastSeen ? a.lastSeen > b.lastSeen : (a.seenAt ?? "") !== (b.seenAt ?? "") ? (a.seenAt ?? "") > (b.seenAt ?? "") : a.id < b.id;
export function uneParSlug<T extends Fiche>(l: T[]): { gardees: T[]; ecartees: T[] } {
  const m = new Map<string, T>(); for (const p of l) { const q = m.get(p.slug); if (!q || devant(p, q)) m.set(p.slug, p); }
  return { gardees: l.filter((p) => m.get(p.slug) === p), ecartees: l.filter((p) => m.get(p.slug) !== p) };
}
