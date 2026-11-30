// Produits suivis : gardés sur l'appareil du visiteur, à sa demande. Rien n'est envoyé.
export type Suivi = { s: string; p: number; d: string };
const KEY = "qa-suivis", MAX = 60;
export function lire(): Suivi[] { try { const l = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(l) ? l.filter((x) => x && typeof x.s === "string" && /^[a-z0-9-]{3,160}$/.test(x.s) && x.p > 0 && typeof x.d === "string") : []; } catch { return []; } }
function ecrire(l: Suivi[]) { try { if (l.length) localStorage.setItem(KEY, JSON.stringify(l.slice(0, MAX))); else localStorage.removeItem(KEY); } catch {} dispatchEvent(new Event("qa-suivis")); }
export const suivi = (s: string) => lire().some((x) => x.s === s);
export function basculer(s: string, p: number) { const l = lire(); ecrire(l.some((x) => x.s === s) ? l.filter((x) => x.s !== s) : [{ s, p, d: new Date().toISOString().slice(0, 10) }, ...l]); }
export function ecouter(f: () => void) { addEventListener("qa-suivis", f); addEventListener("storage", f); return () => { removeEventListener("qa-suivis", f); removeEventListener("storage", f); }; }
