export type Watch = { slug: string; name: string; target: number; from: number };
const K = "qa-suivi";
export const read = (): Watch[] => { try { const v = JSON.parse(localStorage.getItem(K) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
export const save = (w: Watch[]) => { try { localStorage.setItem(K, JSON.stringify(w)); return true; } catch { return false; } };
