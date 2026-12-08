// Fiches consultées : gardées sur l'appareil du visiteur pour lui proposer ses rayons sur l'accueil. Rien n'est envoyé.
// j (facultatif) : nombre de jours différents où la fiche a été ouverte (pour « deuxième fois » sous le bouton Suivre).
export type Vue = { s: string; c: string; p: number; t: number; j?: number };
const KEY = "qa-vus", NON = "qa-vus-non", VISITE = "qa-visite", MAX = 24, ok = (x: Vue) => x && typeof x.s === "string" && /^[a-z0-9-]{3,160}$/.test(x.s) && typeof x.c === "string" && /^[a-z0-9-]{2,80}$/.test(x.c) && x.p >= 0 && x.t > 0;
export function lire(): Vue[] { try { const l = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(l) ? l.filter(ok) : []; } catch { return []; } }
export const retenir = () => { try { return localStorage.getItem(NON) !== "1"; } catch { return false; } };
// Jour local « AAAA-MM-JJ ».
export const jour = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
// La fiche telle qu'elle était avant cette page (lue une fois, avant que noter() ne la remplace).
const avant = new Map<string, Vue | null>();
export function precedente(s: string) { if (!avant.has(s)) avant.set(s, lire().find((x) => x.s === s) ?? null); return avant.get(s)!; }
// Nombre de jours différents où cette fiche a été ouverte, aujourd'hui compris.
export function jours(s: string) { const v = precedente(s); if (!v) return 1; const n = Number.isInteger(v.j) && v.j! > 0 ? v.j! : 1; return jour(v.t) === jour() ? n : n + 1; }
export function noter(v: Omit<Vue, "t" | "j">) { if (!retenir()) return; const j = jours(v.s); try { localStorage.setItem(KEY, JSON.stringify([{ ...v, t: Date.now(), j }, ...lire().filter((x) => x.s !== v.s)].slice(0, MAX))); } catch {} }
// Dernière visite du site sur cet appareil : { j: jour de la visite en cours, a: jour de la visite d'avant }.
// Lue une fois par page, avant d'être mise à jour. Rien n'est gardé si le visiteur a choisi « Ne plus retenir ».
let visite: { j: string; a?: string } | null | undefined;
const date = (x: unknown): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
function lireVisite() { if (visite === undefined) { try { const v = JSON.parse(localStorage.getItem(VISITE) ?? "null"); visite = v && date(v.j) ? { j: v.j, ...(date(v.a) ? { a: v.a } : {}) } : null; } catch { visite = null; } } return visite; }
// Le jour de la visite précédente (un autre jour qu'aujourd'hui), ou null.
export function visitePrecedente() { const v = lireVisite(), auj = jour(); if (!v || !retenir()) return null; const x = v.j === auj ? v.a : v.j; return x && x < auj ? x : null; }
export function noterVisite() {
  const v = lireVisite(), auj = jour();
  try { if (!retenir()) { localStorage.removeItem(VISITE); return; } if (v?.j === auj) return; localStorage.setItem(VISITE, JSON.stringify(v ? { j: auj, a: v.j } : { j: auj })); } catch {}
}
// « Ne plus retenir » : efface l'historique et la date de visite, et n'en garde plus.
export function oublier() { try { localStorage.removeItem(KEY); localStorage.removeItem(VISITE); localStorage.setItem(NON, "1"); } catch {} }
