// Noms écrits tout en capitales par un vendeur (« APPLE IPHONE 17 PRO ») : chaque mot connu reprend son écriture habituelle (« Apple iPhone 17 Pro »).
// Table tirée du catalogue (scripts/casse-noms.mjs). Un mot absent de la table, un sigle ou une référence ne change pas.
import fs from "node:fs";
import path from "node:path";
let table: Record<string, string> | null = null;
const PETITS: Record<string, string> = { DE: "de", DU: "du", ET: "et", AU: "au", EN: "en", LA: "la" };
// Au moins deux mots, dont sept sur dix en capitales : « LG OLED evo C5 » ou « Smeg LVFABBL3 » n'en sont pas.
export function enCapitales(t: string): boolean {
  const l = t.match(/\p{L}{2,}/gu) ?? [];
  return l.length >= 2 && l.filter((w) => w === w.toUpperCase()).length / l.length >= 0.7;
}
export function casse(t: string): string {
  if (!enCapitales(t)) return t;
  table ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "config", "casse-noms.json"), "utf8")) as Record<string, string>; } catch { return {}; } })();
  const x = t.replace(/(\d\s?)(GO|TO)(?![\p{L}\d-])/gu, (_, n: string, u: string) => n + u[0] + "o")
    .replace(/(?<![\p{L}\d-])\p{Lu}{2,}(?![\p{L}\d-])/gu, (w, i: number) => (i && PETITS[w]) || (Object.hasOwn(table!, w) ? table![w] : w));
  return x.replace(/^\p{Ll}+(?=[\s,]|$)/u, (m) => m[0].toUpperCase() + m.slice(1));
}
