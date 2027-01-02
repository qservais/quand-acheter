import { category, eur } from "./data";
import { all as allModels, fromFamily, type Model } from "./models";
import { base as baseDe, commun as communDe, type Base } from "./duel-base";
export type { Base };
import { FAMILIES } from "../../config/families.mjs";
import type { Family } from "./families";
import { slugify } from "./collections";
import { murie } from "./murie";
export type Duel = { slug: string; a: Model; b: Model; kind: "generation" | "gamme" | "marques" };
// Duels entre gammes de marques différentes (slugs de config/families.mjs). Une gamme non publiée fait sauter le duel.
export const ENTRE_GAMMES: [string, string][] = [["kenwood-chef", "kitchenaid-artisan"], ["kenwood-chef", "bosch-mum"], ["kitchenaid-artisan", "smeg-robot"], ["kenwood-cooking-chef", "kitchenaid-artisan"], ["kenwood-kmix", "smeg-robot"], ["iphone", "samsung-galaxy"], ["iphone", "google-pixel"], ["samsung-galaxy", "google-pixel"], ["ps5", "xbox-series"], ["ps5", "switch-2"], ["switch-2", "xbox-series"], ["casque-sony", "bose"], ["airpods", "bose"], ["ipad", "galaxy-tab"], ["apple-watch", "galaxy-watch"], ["apple-watch", "garmin"], ["galaxy-watch", "garmin"], ["tv-lg", "tv-samsung"], ["tv-samsung", "tv-sony"], ["tv-lg", "tv-sony"], ["tv-samsung", "tv-tcl"], ["roborock", "roomba"], ["roborock", "dreame"], ["dreame", "roomba"], ["sonos", "bose"], ["sonos", "jbl"], ["nespresso", "delonghi"], ["delonghi", "jura"], ["canon", "nikon"], ["macbook", "chromebook"], ["ecran-samsung-odyssey", "ecran-lg-ultragear"]];
let cache: Duel[] | null = null;
export const GEN = /(?<![\d"])(?<=[a-z\s-])(\d{1,2})(?=[a-z]?\b)(?![\s-]?(?:"|pouces|inch|mm|go|to|,\d))/g;
// a : le plus récent ou le plus haut de gamme. L’adresse reste stable même en rupture.
export const duels = (): Duel[] => cache ??= (() => {
  const ms = allModels().filter((m) => m.list.some(murie)), key = (m: Model) => `${m.cat}|${m.brand.toLowerCase()}|${m.base.toLowerCase()}`, idx = new Map(ms.map((m) => [key(m), m])), out: Duel[] = [], seen = new Set<string>();
  const add = (a: Model, b: Model, kind: Duel["kind"]) => { const s = `${slugify(a.full)}-ou-${slugify(b.full)}`, r = `${slugify(b.full)}-ou-${slugify(a.full)}`; if (a === b || seen.has(s) || seen.has(r)) return; seen.add(s); out.push({ slug: s, a, b, kind }); };
  for (const a of ms) { const base = a.base.toLowerCase(), pre = `${a.cat}|${a.brand.toLowerCase()}|`;
    for (const m of base.matchAll(GEN)) { const n = Number(m[1]); let hit: Model | undefined; for (const d of [1, 2]) { if (n - d < 1) break; hit = idx.get(`${pre}${base.slice(0, m.index)}${n - d}${base.slice(m.index! + m[1].length)}`); if (hit) break; } if (hit) { add(a, hit, "generation"); break; } }
    for (const suf of [" pro", " max", " ultra", " plus", " fe"]) if (base.endsWith(suf)) { const b = idx.get(pre + base.slice(0, -suf.length)); if (b) suf === " fe" ? add(b, a, "gamme") : add(a, b, "gamme"); } }
  const gamme = (slug: string) => { const f = (FAMILIES as unknown as Family[]).find((x) => x.slug === slug); return f ? fromFamily(f) : null; };
  for (const [x, y] of ENTRE_GAMMES) { const a = gamme(x), b = gamme(y); if (a && b) add(a, b, "marques"); }
  return out;
})();
const gone = (d: Duel) => !d.a.on && !d.b.on ? `${d.a.full} et ${d.b.full} sont indisponibles aujourd’hui.` : !d.a.on ? `${d.a.full} est indisponible aujourd’hui. ${d.b.full} démarre à ${eur(d.b.min)}.` : !d.b.on ? `${d.b.full} est indisponible aujourd’hui. ${d.a.full} démarre à ${eur(d.a.min)}.` : "";
export const ready = (d: Duel) => d.a.on && d.b.on;
export const commun = (d: Duel) => communDe(d.a, d.b);
export const base = (d: Duel): Base | null => baseDe(d.a, d.b);
export const verdict = (d: Duel) => { const x = base(d); if (!x) return gone(d);
  const g = x.g, pct = Math.round((Math.abs(g) / Math.max(x.pa, x.pb)) * 100), [w, l, pw, pl] = g > 0 ? [d.b, d.a, x.pb, x.pa] : [d.a, d.b, x.pa, x.pb];
  if (x.mode === "egal") { const entree = x.ca !== x.n || x.cb !== x.n ? ` Prix d’entrée : ${d.a.full} dès ${eur(d.a.min)}${x.ca ? ` (${x.ca})` : ""}, ${d.b.full} dès ${eur(d.b.min)}${x.cb ? ` (${x.cb})` : ""}.` : "";
    return (g === 0 ? `En ${x.n}, les deux sont au même prix : ${eur(x.pa)}.` : `En ${x.n}, ${w.full} coûte ${eur(pw)}, soit ${eur(Math.abs(g))} de moins (${pct} %) que ${l.full} (${eur(pl)}).`) + entree; }
  if (x.mode === "different") return `${d.a.full} démarre à ${eur(d.a.min)} en ${x.ca}, ${d.b.full} à ${eur(d.b.min)} en ${x.cb}. Aucune version commune n’est en stock à prix fiable aujourd’hui : ces deux prix ne se comparent pas directement.`;
  return g > 0 ? `${d.b.full} démarre à ${eur(d.b.min)}, soit ${eur(g)} de moins (${pct} %) que ${d.a.full}, dès ${eur(d.a.min)}.` : g < 0 ? `${d.a.full} démarre à ${eur(d.a.min)}, soit ${eur(-g)} de moins que ${d.b.full} (${eur(d.b.min)}).` : `Les deux démarrent au même prix : ${eur(d.a.min)}.`; };
// Le conseil « taille du bol » ne vaut que pour les robots pâtissiers : il sortait aussi sur les duels de marques de téléviseurs.
const bol = (d: Duel) => /^robots-(?:patissiers|cuisine)$/.test(d.a.cat);
export const advice = (d: Duel) => { const x = base(d); if (!x) return "Attendez le retour en stock pour comparer, ou visez le plus bas prix connu.";
  // Capacités différentes : pas de conseil tiré d'un écart qui ne compare pas la même chose.
  if (x.mode === "different") return "Comparez version par version dans le tableau avant de choisir.";
  const g = x.g, r = g / x.pa; if (d.kind === "marques") return g <= 0 ? `${d.a.full} n’est pas plus cher aujourd’hui : à usage égal, c’est le choix le plus simple.` : r < 0.12 ? (bol(d) ? `L’écart est faible : choisissez selon la taille du bol, les accessoires et le style.` : "L’écart est faible : choisissez selon les caractéristiques qui comptent pour vous.") : bol(d) ? `L’écart est net : ${d.b.full} est le choix économique si sa taille de bol vous suffit.` : `L’écart est net : ${d.b.full} est le choix économique si ses caractéristiques vous suffisent.`;
  if (d.kind === "gamme") return g <= 0 ? `Le modèle le plus haut de gamme n’est pas plus cher aujourd’hui : prenez ${d.a.full}.` : r < 0.12 ? `L’écart est faible : ${d.a.full} mérite d’être regardé en premier.` : `L’écart est net : ${d.b.full} suffit si ses options vous conviennent.`;
  return g <= 0 ? `Le plus récent n’est pas plus cher aujourd’hui : prenez ${d.a.full}.` : r < 0.1 ? `L’écart est faible : à ce prix, ${d.a.full} est plus logique, il sera mis à jour plus longtemps.` : r < 0.25 ? `L’économie est réelle sans être énorme : choisissez ${d.b.full} si le prix passe avant tout.` : `L’économie est importante : ${d.b.full} est le choix économique.`; };
export const catName = (d: Duel) => category(d.a.cat)!.name;
