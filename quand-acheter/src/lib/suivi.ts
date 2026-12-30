// Produits suivis : gardés sur l'appareil du visiteur, à sa demande. Rien n'est envoyé.
// s : adresse, p : prix au moment du suivi, d : date du suivi, v (facultatif) : dernier prix vu (fiche ou « Mes produits »).
export type Suivi = { s: string; p: number; d: string; v?: number };
const KEY = "qa-suivis", MAX = 60;
const prixOk = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0 && n < 100000;
export function lire(): Suivi[] {
  try {
    const l = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(l) ? l.filter((x) => x && typeof x.s === "string" && /^[a-z0-9-]{3,160}$/.test(x.s) && x.p > 0 && typeof x.d === "string")
      .map((x): Suivi => ({ s: x.s, p: Number(x.p), d: x.d, ...(prixOk(x.v) ? { v: x.v } : {}) })) : [];
  } catch { return []; }
}
function ecrire(l: Suivi[]) { try { if (l.length) localStorage.setItem(KEY, JSON.stringify(l.slice(0, MAX))); else localStorage.removeItem(KEY); } catch {} dispatchEvent(new Event("qa-suivis")); }
export const suivi = (s: string) => lire().some((x) => x.s === s);
export function basculer(s: string, p: number) { const l = lire(); ecrire(l.some((x) => x.s === s) ? l.filter((x) => x.s !== s) : [{ s, p, d: new Date().toISOString().slice(0, 10) }, ...l]); }
// Annuler un retrait : le suivi revient à sa place, avec son prix et sa date d'origine.
export function remettre(x: Suivi, rang: number) { const l = lire().filter((y) => y.s !== x.s); l.splice(Math.max(0, rang), 0, x); ecrire(l); }
export function ecouter(f: () => void) { addEventListener("qa-suivis", f); addEventListener("storage", f); return () => { removeEventListener("qa-suivis", f); removeEventListener("storage", f); }; }
// Prix de référence d'un suivi : le plus bas entre le prix au suivi et le dernier prix vu.
export const reference = (x: Suivi) => Math.min(x.p, x.v ?? x.p);
// « Vu » : retient le prix du jour comme dernier prix vu. N'écrit que si quelque chose change.
export function marquerVus(prix: ReadonlyMap<string, number>) {
  const l = lire(); let change = false;
  const n = l.map((x) => { const v = prix.get(x.s); if (!prixOk(v) || x.v === v) return x; change = true; return { ...x, v }; });
  if (change) ecrire(n);
}
