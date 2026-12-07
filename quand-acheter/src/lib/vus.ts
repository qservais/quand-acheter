// Fiches consultées : gardées sur l'appareil du visiteur pour lui proposer ses rayons sur l'accueil. Rien n'est envoyé.
export type Vue = { s: string; c: string; p: number; t: number };
const KEY = "qa-vus", NON = "qa-vus-non", MAX = 24, ok = (x: Vue) => x && typeof x.s === "string" && /^[a-z0-9-]{3,160}$/.test(x.s) && typeof x.c === "string" && /^[a-z0-9-]{2,80}$/.test(x.c) && x.p >= 0 && x.t > 0;
export function lire(): Vue[] { try { const l = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(l) ? l.filter(ok) : []; } catch { return []; } }
export const retenir = () => { try { return localStorage.getItem(NON) !== "1"; } catch { return false; } };
export function noter(v: Omit<Vue, "t">) { if (!retenir()) return; try { localStorage.setItem(KEY, JSON.stringify([{ ...v, t: Date.now() }, ...lire().filter((x) => x.s !== v.s)].slice(0, MAX))); } catch {} }
// « Ne plus retenir » : efface l'historique et n'en garde plus.
export function oublier() { try { localStorage.removeItem(KEY); localStorage.setItem(NON, "1"); } catch {} }
