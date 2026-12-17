import { lire } from "../../axes";
// High-tech : ce que le nom dit du produit. Diagonale, capacité, boîtier, dalle, année, système, clavier.
const num = (s: string) => parseFloat(s.replace(",", "."));
// « 11 Pouces », « 65'' », « 24´´ », « 16" ».
const POUCES = /\b(\d{1,2}(?:[.,]\d)?) ?(?:pouces?\b|''|"|´´|″)/i;
// Portable : la diagonale ouvre la référence (« 15IRH10 », « 14-em0957nb », « E14 », « G16 », « AL15-33P »).
const PORTABLE = /(?:^|\s)[A-Z]{0,3}(1[1-8])(?!\s?(?:Go|To|GB|TB)\b)(?=s?(?:\s|$)|-|[A-Z])/;
// Chromebook : « 514 », « CB516 » (série puis diagonale).
const CHROMEBOOK = /(?:^|\s)(?:C[BP])?[1-9](1[1-8])(?=\s|-|$)/;
// Écran PC Samsung : « LS27FG602… », « LC34G55T… ».
const SAMSUNG = /\bL[SC](\d{2})[A-Z]/;
// Autres écrans PC : « 27GS85Q », « C27G42FE », « XG32UCWMG », « 341CQPX », « 34WD-10 » ; jamais « X24 », « 240Hz » ni « PA401 ».
const MONITEUR = /(?:^|\s)[A-Z]{0,3}(1[3-9]|[2-5]\d)(?=[A-Z]|\d[A-Z])(?!\d?H[zZ])/;
// Accessoires rangés avec les appareils (ruban LED « pour TV de 75 à 85 pouces », clavier pour iPad) : pas de diagonale à eux.
export const accessoire = (name: string) => /\b(?:ruban|magic keyboard|keyboard folio|support mural|housse|coque)\b|\bpour (?:tv|ipad)\b/i.test(name);
export function pouces(name: string, cat: string): number | null {
  if (accessoire(name)) return null;
  const x = name.match(POUCES);
  if (cat === "televiseurs") { const e = lire(name, cat).axes["Écran"] ?? (x && `${x[1]}`); const n = e ? parseInt(e) : NaN; return n >= 19 && n <= 120 ? n : null; }
  if (cat === "tablettes") { const n = x ? num(x[1]) : NaN; return n >= 7 && n <= 15 ? n : null; }
  if (cat === "ordinateurs-portables") { const n = x ? num(x[1]) : Number((name.match(PORTABLE) ?? (/chromebook/i.test(name) ? name.match(CHROMEBOOK) : null))?.[1] ?? NaN); return n >= 11 && n <= 18.5 ? n : null; }
  if (cat === "ecrans") { if (x) return num(x[1]); const m = /^samsung\b/i.test(name) ? name.match(SAMSUNG) : name.match(MONITEUR); return m ? Number(m[1]) : null; }
  return null;
}
// Capacité de stockage, en Go. Portables : le second nombre de « 24 Go/1 To » (le premier est la mémoire vive).
// Téléphones et tablettes : bol écrit souvent la mémoire vive avant le stockage (« 8GB 128GB », « 12 Go 512 Go », « 12G RAM 512GB ») ;
// on garde la plus grande capacité d'au moins 32 Go (aucune mémoire vive n'y arrive, aucun stockage récent n'est en dessous).
const CAPA = /(?<![\d.,])(\d{1,4})\s?(Go|GB|To|TB)\b/gi;
export function go(name: string, cat: string): number | null {
  if (cat === "smartphones" || cat === "tablettes") { const l = [...name.matchAll(CAPA)].map((m) => Number(m[1]) * (/^t/i.test(m[2]) ? 1024 : 1)).filter((x) => x >= 32); return l.length ? Math.max(...l) : null; }
  const s = lire(name, cat).axes["Stockage"] ?? name.match(/\b\d+ ?(?:Go|To)\b/i)?.[0]; if (!s) return null;
  const v = s.split("/").at(cat === "ordinateurs-portables" ? -1 : 0)!.trim(), n = parseInt(v);
  return /\b(?:To|TB)$/i.test(v) ? n * 1024 : n;
}
export const capacite = (g: number) => g >= 1024 ? `${g / 1024} To` : `${g} Go`;
// Montres : taille du boîtier.
export const mm = (name: string) => { const x = name.match(/\b(\d{2}) ?mm\b/i); return x ? Number(x[1]) : null; };
// Dalle d'un téléviseur ou d'un écran PC.
export function dalle(name: string, cat: string): string | null {
  if (/OLED/i.test(name)) return "oled";
  if (cat !== "televiseurs") return null;
  if (/mini-?led|neo qled/i.test(name)) return "mini";
  if (/\bQLED\b|\bQNED/i.test(name)) return "qled";
  if (/\bLED\b|crystal uhd/i.test(name)) return "led";
  return null;
}
// Année du modèle, quand le nom la donne entre parenthèses : « (2025) », « (2024/2022) ».
export const annee = (name: string) => { const x = name.match(/\((?:[^)]*\D)?(20[12]\d)\b[^)]*\)/); return x ? Number(x[1]) : null; };
// Système : lu dans le nom ou la marque.
export function systeme(name: string, brand: string | null, cat: string): string | null {
  if (cat === "smartphones") return /^apple$/i.test(brand ?? "") || /\biphone\b/i.test(name) ? "ios" : "android";
  if (cat === "tablettes") return accessoire(name) ? null : /\bipad\b/i.test(name) ? "ios" : /\b(?:galaxy tab|xiaomi pad|redmi pad|lenovo tab|honor pad|oneplus pad|poco pad)\b/i.test(name) ? "android" : null;
  if (cat === "ordinateurs-portables") return /\bmacbook\b/i.test(name) ? "mac" : /\bchromebook\b/i.test(name) ? "chrome" : "win";
  return null;
}
export const clavier = (name: string) => name.match(/\b(AZERTY|QWERTY)\b/i)?.[1].toUpperCase() ?? null;
// En centimètres, comme en magasin.
export const cm = (p: number) => Math.round(p * 2.54);
// Tranches de taille d'un rayon : nom du filtre, diagonale du gabarit, proportion de l'écran (largeur / hauteur) et intervalle couvert.
export type Tranche = { v: string; l: string; d: number; ar: number; min: number; max: number };
const t = (v: string, l: string, d: number, ar: number, min: number, max: number): Tranche => ({ v, l, d, ar, min, max });
export const TRANCHES: Record<string, Tranche[]> = {
  televiseurs: [t("43", "43″ et moins", 43, 16 / 9, 0, 45), t("55", "48 à 55″", 55, 16 / 9, 45.5, 57), t("65", "65″", 65, 16 / 9, 57.5, 70), t("75", "75 à 77″", 77, 16 / 9, 70.5, 80), t("85", "83″ et plus", 85, 16 / 9, 80.5, 200)],
  ecrans: [t("24", "24″ et moins", 24, 16 / 9, 0, 25), t("27", "27″", 27, 16 / 9, 25.5, 28.5), t("32", "32″", 32, 16 / 9, 29, 33), t("34", "34 à 43″", 34, 21 / 9, 33.5, 44), t("49", "45″ et plus", 49, 32 / 9, 44.5, 99)],
  tablettes: [t("8", "8 à 9″", 8.7, 2 / 3, 0, 9.9), t("11", "10 à 11″", 11, 2 / 3, 10, 11.9), t("13", "12 à 13″", 13, 2 / 3, 12, 13.9), t("14", "14″ et plus", 14.6, 2 / 3, 14, 99)],
  "ordinateurs-portables": [t("14", "13 à 14″", 14, 16 / 10, 0, 14.9), t("16", "15 à 16″", 16, 16 / 10, 15, 16.9), t("18", "17 à 18″", 17.3, 16 / 10, 17, 99)],
};
export const tranche = (cat: string, d: number | null) => d == null ? undefined : TRANCHES[cat]?.find((x) => d >= x.min && d <= x.max);
// « 10,9 », « 65 ».
export const fmt = (n: number) => n.toLocaleString("fr-BE", { maximumFractionDigits: 1 });
// Portables : mémoire vive en Go (« 16 Go RAM », « 24 Go/1 To », « 16GB, 1TB SSD »), quand le nom la donne.
export function ram(name: string): number | null {
  const x = name.match(/\b(\d{1,3}) ?(?:Go|GB)\b(?= ?(?:de )?(?:RAM|LPDDR|DDR|\/ ?\d|,? ?\d+ ?(?:Go|GB|To|TB)))/i) ?? name.match(/\b(?:RAM|mémoire)\s*:?\s*(\d{1,3}) ?(?:Go|GB)\b/i);
  const n = x ? Number(x[1]) : NaN; return n >= 4 && n <= 128 ? n : null;
}
// Portables : famille de processeur.
export function puce(name: string): string | null {
  if (/\bmacbook\b/i.test(name)) return "apple";
  if (/\bsnapdragon\b|\bX2? (?:Plus|Elite)\b|\bX1[EP]\b/i.test(name)) return "arm";
  if (/\b(?:ryzen|amd)\b/i.test(name)) return "amd";
  if (/\b(?:intel|core|celeron|pentium|i[3579]-\d|ultra [579])\b|\bN\d{3}\b/i.test(name)) return "intel";
  return null;
}
// Portables pensés pour le jeu : carte graphique dédiée ou gamme gaming.
export const gaming = (name: string) => /\b(?:RTX|GTX|gaming|gamer|ROG|legion|predator|nitro|omen|alienware|katana|cyborg|crosshair|TUF|victus|LOQ|raider|stealth|vector|strix)\b/i.test(name);
