import { propre } from "../../config/noms-nl.mjs";
// Sépare le modèle (grand) de ses caractéristiques (petit).
const COLOR = /^(noir|noire|blanc|blanche|gris|argent|argenté|bleu|rouge|vert|rose|or|violet|mauve|orange|beige|crème|jaune|titane|bordeaux|graphite|anthracite|minuit|lumière|bronze|black|white|grey|silver|pearl|menthe|turquoise|brun|cerise|acier|inox|zwart|lavande|squad)$/i;
// Couleur, clavier ou bracelet : ce qui ne change ni la machine ni, en général, le prix.
export const finition = (s: string) => /^(AZERTY|QWERTY)$/i.test(s) || COLOR.test(s.split(/[\s,/]/)[0]) || /\b(bracelet|boucle|band|loop)\b/i.test(s);
export function split(name: string, brand?: string | null): { base: string; specs: string[] } {
  let t = name.replace(/\s+/g, " ").trim(); const specs: string[] = [];
  if (brand && t.toLowerCase().startsWith(brand.toLowerCase() + " ") && t.length > brand.length + 4 && t.slice(brand.length + 1).split(" ")[0].length > 2) t = t.slice(brand.length + 1);
  t = t.replace(/\s*\(([^)]*)\)/g, (m, x: string) => { if (/^\d{4}$/.test(x) || /^\d(?:e|er|ère)? ?gén/i.test(x)) return m; specs.push(x.replace(/\s*\/\s*/g, " / ")); return " "; }).replace(/\s+/g, " ").trim();
  // Références longues et mentions descriptives : utiles, mais secondaires.
  t = t.replace(/(?<=\S+ )\b(?=[A-Z0-9/.-]*\d[A-Z0-9/.-]*\d[A-Z0-9/.-]*\d)(?=[A-Z0-9/.-]*[A-Z])[A-Z0-9][A-Z0-9/.-]{7,}\b/g, (m) => { specs.push(m); return ""; }).replace(/\s+/g, " ").trim();
  const ex = t.search(/(?<=\s)(?:Casque\b|Écouteurs\b|Enceintes?\b|Lecteur\b|Incurvé\b|avec\s|Édition\s|Réduction de Bruit|Multicuiseur)/i);
  if (ex > 3) { specs.push(t.slice(ex).trim().replace(/^./, (x) => x.toUpperCase())); t = t.slice(0, ex).trim(); }
  // « 448 Go/s » est un débit, pas une capacité : jamais coupé en « 448 Go » et « /s ».
  const at = t.search(/(?<=\s)(?:\d+\s?(?:Go|To|GB|TB)\b(?!\/s)|\d{2}\s?mm\b|AZERTY\b|QWERTY\b|[45]G\b|Wifi\b|Cellular\b|\+ )/i);
  let base = at > 0 ? t.slice(0, at).trim() : t, rest = at > 0 ? t.slice(at).trim() : "";
  // Couleur en fin de nom.
  const w = base.split(" "); let k = w.length; while (k > 1 && (COLOR.test(w[k - 1].replace(/[,/].*/, "")) || (/^(clair|foncé|sombre|stellaire|rose|de|\/)$/i.test(w[k - 1]) && COLOR.test(w[k - 2] ?? "")))) k--;
  if (k < w.length) { rest = `${w.slice(k).join(" ")} ${rest}`.trim(); base = w.slice(0, k).join(" "); }
  if (rest) { const parts = rest.match(/\d+\s?(?:Go|To|GB|TB)(?:\s?\/\s?\d+\s?(?:Go|To|GB|TB))?(?!\/s)(?:\s(?:RAM|ROM|SSD|HDD|(?:LP)?DDR\dX?(?:-SDRAM)?(?:\sRAM)?)\b,?)?|\d{2}\s?mm|AZERTY|QWERTY|[45]G\b|Wifi(?:\s\+\s5G)?|Cellular|\+ .+$|[^\s].*?(?=\s(?:\d+\s?(?:Go|To|GB|TB|mm)|AZERTY|QWERTY|[45]G\b|Wifi|Cellular|\+ )|$)/gi) ?? [rest]; specs.push(...parts.map((x) => x.trim().replace(/^\+ /, "avec ")).filter(Boolean)); }
  // La marque seule ne suffit pas : « Bosch » devient « Bosch WGG244Z0FG ».
  if (!/\s/.test(base.trim()) && specs.length && base.trim() === name.trim().split(" ")[0]) base = `${base.trim()} ${specs.shift()}`;
  // Ponctuation laissée par ce qu'on a retiré : « De'Longhi, ECAM220.22.GB, Volautomatische » ne devient pas « De'Longhi, , Volautomatische ».
  return { base: propre(base).replace(/[\s,/–-]+$/, ""), specs: specs.map((x) => propre(x).replace(/^[\s,]+|[\s,]+$/g, "")).filter(Boolean) };
}

// Nom court pour les résultats de recherche : sans détails entre parenthèses, coupé à un mot.
// Nom de modèle pour une phrase : les segments entiers du nom (séparés par des virgules) qui tiennent dans max signes, jamais une caractéristique coupée en deux.
export const modeleCourt = (name: string, max = 40) => { const s = brief(name, 999).split(", "); let t = s[0]; for (const x of s.slice(1)) { if (t.length + x.length + 2 > max) break; t += `, ${x}`; } return brief(t, max); };
export function brief(name: string, max: number) {
  const t = name.replace(/\s+/g, " ").replace(/\s*\((?!\d{4}\)|\d(?:e|er|ère)? ?gén)[^)]*\)/gi, "").replace(/(\d) ?pouces/gi, '$1"').replace(/ Réduction de Bruit| Casque (?:Sans Fil|de Bureau|Gamer).*$/i, "").trim();
  // Un nombre isolé après une virgule perd son unité à la coupe (« GDDR6, 448 » pour « 448 Go/s ») : retiré avec elle.
  if (t.length <= max) return t; const c = t.slice(0, max + 1); return c.slice(0, Math.max(c.lastIndexOf(" "), max - 14)).replace(/,\s*\d+$/, "").replace(/[\s,/+–-]+$/, "")
    // Pas de coupe sur un mot-outil : « Machine à » ou « barbecue de » en fin de titre (« … Machine à moins cher : 243 € »).
    .replace(/(?:[\s,]+(?:à|au|aux|de|du|des|d’|d'|le|la|les|et|ou|pour|avec|sans|en|sur|un|une|met|voor|van|het|een))+$/i, "");
}
