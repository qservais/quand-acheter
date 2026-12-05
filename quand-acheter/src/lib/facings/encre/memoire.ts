// Cartes mémoire et clés USB : la capacité totale (en Go) et le format, lus dans le nom.
export type Format = "microsd" | "sd" | "usb";
export type Memoire = { go: number; format: Format };
// « 128GB », « 1TB », « 3x64GB », « Twinpack », « Duo Pack » : la capacité de toute la boîte.
export function memoire(name: string): Memoire | null {
  const t = name.replace(/\s+/g, " ");
  const m = t.match(/\b(?:(\d) ?x ?)?(\d+) ?(GB|TB|Go|To|G)\b/i); if (!m) return null;
  const lot = m[1] ? Number(m[1]) : /twin ?pack|duo pack/i.test(t) ? 2 : 1;
  const go = Number(m[2]) * (/^t/i.test(m[3]) ? 1000 : 1) * lot;
  const format: Format = /micro ?sd|\bmsd\b|m\.sd/i.test(t) ? "microsd" : /\bsd(?:hc|xc)?\b/i.test(t) ? "sd" : "usb";
  return go >= 1 ? { go, format } : null;
}
export const capacite = (go: number) => go >= 1000 ? `${(go / 1000).toLocaleString("fr-BE")} To` : `${go} Go`;
