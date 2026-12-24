// Offres des annonceurs Awin (data/awin-offres.json, relu à chaque publication par scripts/awin-offres.mjs),
// montrées comme cases partenaires dans les bannières et grilles des rayons concernés (components/Banniere.tsx).
// Règles : une offre n'apparaît que dans un rayon qu'elle concerne, entre ses dates, avec la photo d'un vrai produit du rayon ;
// une offre qu'on ne sait pas dire en français n'est pas montrée sur quandacheter.com (wanneerkopen.com garde le titre d'origine).
// Les remises « −25 % sur tout LEGO X » d'un même marchand, aux mêmes dates, sont regroupées en une seule case.
import fs from "node:fs";
import path from "node:path";
import { byCategory, inStock, stale, type Product } from "./data";
import { photos } from "./photos";
import { LANGUE } from "./langue";

type Offre = { id: number; mid: string; marchand: string; type: string; code: string; titre: string; description: string; du: string; au: string; url: string; lien: string };
export type CaseOffre = { cle: string; href: string; ext: string; fin: string; gauche: string; sous: string; etiquette: string; titre: string; bas: string; image: string; bouton: string };

let lu: Offre[] | null = null;
const offres = (): Offre[] => lu ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "awin-offres.json"), "utf8")).offres ?? []; } catch { return []; } })();
const nl = () => (LANGUE as string) === "nl";
const jusqua = (iso: string) => `jusqu’au ${new Date(iso).toLocaleDateString(nl() ? "nl-BE" : "fr-BE", { day: "numeric", month: "short", timeZone: "Europe/Brussels" })}`;

// DreamLand : la page française d'une action se retrouve par son numéro.
const versFr = (u: string) => nl() ? u : u.replace(/\/nl\/acties\/[^/]+\/(\d+)/, "/fr/actions/promo/$1").replace("dreamland.be/nl/", "dreamland.be/fr/");
const suivi = (o: Offre, u: string) => o.lien.includes("ued=") ? o.lien.replace(/ued=[^&]*/, `ued=${encodeURIComponent(u)}`) : o.lien;

// Rayons concernés et mots qui désignent les produits à photographier.
const RAYONS: [RegExp, string[]][] = [
  [/\bLEGO\b/i, ["lego"]],
  [/puzzel|puzzle|Ravensburger|Wasgij|Jan Van Haasteren/i, ["puzzles"]],
  [/\bJBL\b/i, ["enceintes", "ecouteurs-casques"]],
  [/\bTrust\b/i, ["claviers-souris", "casques-gaming"]],
];
// Titres néerlandais de DreamLand → français. Une offre absente d'ici n'est pas montrée en français.
type Dit = { gauche: string; titre: string; themes?: string[]; mots: string[] };
function dire(o: Offre): Dit | null {
  const t = o.titre.replace(/\s+/g, " ").trim();
  let m = t.match(/^(\d+)% korting op (?:alle|alles van) (LEGO) (.+)$/i);
  if (m) { const th = m[3].split(/, | en /).map((x) => x.trim()).filter(Boolean); return { gauche: `−${m[1]} %`, titre: `LEGO ${th.join(", ")}`, themes: th, mots: ["LEGO", ...th] }; }
  m = t.match(/^(\d+)% korting op (?:alle|alles van) (JBL|Trust)$/i);
  if (m) return { gauche: `−${m[1]} %`, titre: `Tout ${m[2]}`, mots: [m[2]] };
  m = t.match(/^2 \+ 1 gratis op alle (kartonnen 2D-)?puzzels van (.+)$/i);
  if (m) return { gauche: "2 + 1", titre: `Puzzles ${m[1] ? "en carton " : ""}${m[2].replace(/ en /g, " et ")} : le 3e offert`, mots: m[2].split(/ en /) };
  m = t.match(/^Gratis LEGO Kerstman bij aankoop vanaf (\d+) euro LEGO$/i);
  if (m) return { gauche: "Offert", titre: `Père Noël LEGO offert dès ${m[1]} € d’achat LEGO`, mots: ["LEGO"] };
  if (/^LEGO.*DreamDeals|DreamDeals.*LEGO/i.test(t)) return { gauche: "DreamDeals", titre: "LEGO : derniers stocks à prix cassés", mots: ["LEGO"] };
  return null;
}

function photo(cats: string[], mots: string[], mid: string): string | null {
  const ps = cats.flatMap((c) => byCategory(c)).filter((p) => !stale(p) && p.image);
  const nom = (p: Product, w: string) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(p.name);
  const essais = [...mots.slice(1), mots[0]].filter(Boolean);
  for (const w of essais) { const l = ps.filter((p) => nom(p, w)), p = l.find((x) => x.merchant === "dreamland" && inStock(x)) ?? l.find(inStock) ?? l[0]; if (p) return photos(p)[0] ?? null; }
  void mid; return null;
}

// Cases d'offres pour un rayon (aujourd'hui), les plus fortes d'abord.
export function offresRayon(cat: string): CaseOffre[] {
  const jour = new Date().toISOString(), cases: (CaseOffre & { poids: number; fin: string; cle2: string; themes?: string[] })[] = [];
  for (const o of offres()) {
    if (!(o.du <= jour && jour <= o.au) || o.type !== "promotion") continue;
    const r = RAYONS.find(([re]) => re.test(o.titre)); if (!r || !r[1].includes(cat)) continue;
    const d = dire(o); if (!d && !nl()) continue;
    const titre = nl() ? o.titre : d!.titre, image = photo(r[1], d?.mots ?? [], o.mid); if (!image) continue;
    const marchand = o.marchand.replace(/ BE$/, "");
    cases.push({ cle: `awin-${o.id}`, href: suivi(o, versFr(o.url)), ext: marchand, gauche: d?.gauche ?? "Promo", sous: `chez ${marchand}`, etiquette: `${marchand} · ${jusqua(o.au)}`,
      titre, bas: "Remise appliquée sur le site du marchand, dans la limite des stocks", image, bouton: "Voir l’offre",
      poids: /^−(\d+)/.test(d?.gauche ?? "") ? Number(d!.gauche.match(/\d+/)![0]) : d?.gauche === "Offert" ? 20 : 10, fin: o.au, cle2: `${o.mid}|${d?.gauche}|${o.au.slice(0, 10)}`, themes: d?.themes });
  }
  // « −25 % sur LEGO Star Wars », « … Creator », … : une seule case, qui renvoie vers la page du premier thème (les offres à un seul thème d'abord).
  cases.sort((a, b) => (a.themes?.length ?? 0) - (b.themes?.length ?? 0));
  const vus = new Map<string, (typeof cases)[number]>(), l: typeof cases = [];
  for (const c of cases) {
    const deja = c.themes && vus.get(c.cle2);
    if (deja) { deja.themes = [...deja.themes!, ...c.themes!]; deja.titre = nl() ? deja.titre : `LEGO ${deja.themes.slice(0, 3).join(", ")}${deja.themes.length > 3 ? "…" : ""}`; continue; }
    if (c.themes) vus.set(c.cle2, c);
    l.push(c);
  }
  const titres = new Set<string>();
  return l.filter((c) => !titres.has(c.titre) && !!titres.add(c.titre)).sort((a, b) => b.poids - a.poids || a.fin.localeCompare(b.fin)).map(({ poids, fin, cle2, themes, ...c }) => { void poids; void cle2; void themes; return { ...c, fin: fin.slice(0, 10) }; });
}

// Code promo général d'un marchand (ex. Simbye ESIM15), s'il est actif aujourd'hui.
export function codeGeneral(mid: string): { code: string; pct: string; lien: string } | null {
  const jour = new Date().toISOString();
  const o = offres().find((x) => x.mid === mid && x.type === "voucher" && x.du <= jour && jour <= x.au && /^[A-Z0-9]+$/.test(x.code) && !/redirect=/.test(x.url) && /^ESIM\d+$|^[A-Z]+\d+$/.test(x.code) && /discount\/[A-Z0-9]+$/.test(x.url));
  if (!o) return null;
  const pct = (o.description.match(/(\d+)\s*%/) ?? o.titre.match(/(\d+)\s*%/) ?? o.code.match(/(\d+)$/))?.[1];
  return pct ? { code: o.code, pct, lien: suivi(o, `${o.url}?redirect=${encodeURIComponent(nl() ? "/nl" : "/fr")}`) } : null;
}
