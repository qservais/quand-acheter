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
const lire = () => table ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "config", "casse-noms.json"), "utf8")) as Record<string, string>; } catch { return {}; } })();
// Sigles écrits comme des mots par un vendeur (« Ssd », « Usb-c »), dans tous les noms.
const sigles = (t: string) => t.replace(/(?<![\p{L}\d-])Usb(-c)?(?![\p{L}\d])/gu, (_, c?: string) => `USB${c ? "-C" : ""}`).replace(/(?<![\p{L}\d-])(?:Ssd|Gps)(?![\p{L}\d-])/gu, (m) => m.toUpperCase()).replace(/(?<![\p{L}\d-])Led(?![\p{L}\d-]| Zeppelin)/gu, "LED");
export function casse(nom: string): string {
  // Un long mot en capitales entre parenthèses : « DJI Neo 2 Fly More Combo (RADIOCOMMANDE RC-N3) ».
  const t = sigles(nom).replace(/\([^)]*\)/g, (g) => g.replace(/(?<![\p{L}\d-])\p{Lu}{8,}(?![\p{L}\d-])/gu, (w) => (Object.hasOwn(lire(), w) ? lire()[w] : w)));
  // La marque seule en capitales devant un nom bien écrit : « APPLE iPad Mini », « HUGO BOSS Hugo Man ».
  if (!enCapitales(t)) return t.replace(/^(?:\p{Lu}{4,},?\s)+/u, (d) => d.replace(/\p{Lu}+/gu, (w) => (Object.hasOwn(lire(), w) ? lire()[w] : w)));
  const mots = lire();
  const x = t.replace(/(\d\s?)(GO|TO)(?![\p{L}\d-])/gu, (_, n: string, u: string) => n + u[0] + "o")
    .replace(/(?<![\p{L}\d-])\p{Lu}{2,}(?:-\p{Lu}{2,})?(?![\p{L}\d-])/gu, (w, i: number) => (i && PETITS[w]) || (Object.hasOwn(mots, w) ? mots[w] : w));
  return x.replace(/^\p{Ll}+(?=[\s,]|$)/u, (m) => m[0].toUpperCase() + m.slice(1));
}
