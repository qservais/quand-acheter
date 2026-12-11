// Lien entre quandacheter.com et wanneerkopen.com : même page, autre langue.
import fs from "node:fs";
import path from "node:path";
import { autrePage, enNeerlandais, MARCHANDS_NL, nomDe, OUVERT, SEULS_NL, SITE_FR, SITE_NL, slugDe } from "../../config/langues.mjs";
import { allProducts, byCategory, live, product, stale, withVerdict } from "./data";
import { classement } from "./pas-cher";
import { fourchettes } from "./tranches";
import { versBe, versFr } from "./france";
import { suivis } from "./soldes";
import { extension, formatTcg, PAGE, pageTcg } from "./tcg-pages";
import { solo } from "./collections";
import { propre } from "../../config/noms-nl.mjs";
export const LANGUE: "fr" | "nl" = "fr";
const nl = () => (LANGUE as string) === "nl";
export const AUTRE = nl() ? SITE_FR : SITE_NL;
let db: { p: Record<string, [string | null, string]> } | null = null;
const noms = () => db ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "nl.json"), "utf8")); } catch { return { p: {} }; } })()!;
const fiche = (slug: string): string | null => { const p = product(slug) as (ReturnType<typeof allProducts>[number] & { fr?: string }) | undefined; if (!p || stale(p) || SEULS_NL.has(p.merchant) || !enNeerlandais(p, noms())) return null; return nl() ? p.fr ?? null : slugDe(p, noms()); };
const rayonOk = (cat: string) => nl() || byCategory(cat).some((p) => enNeerlandais(p, noms()));
// Page soldes d'un rayon : l'autre site l'a aussi s'il y compte au moins 8 de ces produits (même seuil que lib/soldes).
const soldesOk = (cat: string) => suivis(cat).filter((p) => nl() ? !SEULS_NL.has(p.merchant) : enNeerlandais(p, noms())).length >= 8;
// Cartes à collectionner : l'autre site a la page s'il y compte au moins 4 produits du format ou de l'extension, lus sous leur nom dans l'autre langue, dédoublonnés comme là-bas
// (fiches du site néerlandais : celles de son data.ts ; nom français : nomFr, ajouté par nl/patchs.mjs). Même seuil que lib/tcg-pages.
const tcgOk = (slug: string) => { const x = pageTcg(slug); if (!x) return false;
  const l = nl() ? x.items.map((p) => ({ ...p, name: (p as typeof p & { nomFr?: string }).nomFr ?? p.name }))
    : x.items.filter((p) => MARCHANDS_NL.has(p.merchant) && (p.merchant !== "maxizoo" || !!noms().p[p.id])).map((p) => ({ ...p, name: nomDe(p, noms()) }));
  return solo(l.filter((p) => x.fmt ? formatTcg(p) === x.fmt : extension(p)?.slug === x.ext?.slug)).length >= PAGE; };
// Pages « meilleur » (pas cher, fourchettes de prix) : l'autre site n'est lié que s'il a la page et l'ouvre aux moteurs (même calcul que lib/pas-cher et lib/tranches,
// sur ses fiches, sous leur nom dans l'autre langue pour dédoublonner comme là-bas).
// Depuis quandacheter.com : les fiches publiées en néerlandais, renommées (les fiches Zooplus.nl, propres au site néerlandais, ne sont pas chargées ici : compte un peu bas, lien omis plutôt que faux).
// Depuis wanneerkopen.com : ses fiches sans Zooplus.nl, sous leur nom français ; le site français suit tous ces magasins et d'autres, donc une page ouverte ici l'est aussi là-bas.
let ouvertes: Set<string> | null = null;
const trancheOk = (slug: string) => {
  ouvertes ??= (() => { const ps = nl()
    ? live().filter((p) => !SEULS_NL.has(p.merchant)).map((p) => withVerdict({ ...p, name: propre((p as typeof p & { nomFr?: string }).nomFr ?? p.name) }))
    : live().filter((p) => enNeerlandais(p, noms())).map((p) => withVerdict({ ...p, name: nomDe(p, noms()) }));
    return new Set([...classement(ps), ...fourchettes(ps)].filter((x) => x.ok).map((x) => x.slug)); })();
  return ouvertes.has(slug); };
export const autre = (chemin: string): string | null => OUVERT ? autrePage(chemin, !nl(), { rayonOk, fiche, soldesOk, tcgOk, trancheOk }) : null;
// Section France (quandacheter.com/fr/) : fr-FR à côté de fr-BE, dans les deux sens, et nl-BE quand la page belge a sa jumelle néerlandaise (même jeu de langues que sur la page belge).
// Le site néerlandais ne charge pas les fiches françaises : il ne cite /fr/ que pour les pages fixes (accueil, soldes, calendrier, Black Friday), toujours construites sous /fr/.
// x-default : la page belge en français, la même sur les trois sites.
const FIXES_FR = new Set(["/", "/soldes/", "/calendrier/", "/black-friday/"]);
export function langues(chemin: string): Record<string, string> | undefined {
  if (!nl() && chemin.startsWith("/fr/")) { const be = versBe(chemin); if (!be) return undefined; const a = autre(be); return { "fr-FR": SITE_FR + chemin, "fr-BE": SITE_FR + be, ...(a ? { "nl-BE": SITE_NL + a } : {}), "x-default": SITE_FR + be }; }
  const a = autre(chemin), f = nl() ? null : versFr(chemin); if (!a && !f) return undefined;
  if (nl()) return { "nl-BE": SITE_NL + chemin, "fr-BE": SITE_FR + a, ...(a && FIXES_FR.has(a) ? { "fr-FR": SITE_FR + "/fr" + a } : {}), "x-default": SITE_FR + a };
  return { "fr-BE": SITE_FR + chemin, ...(a ? { "nl-BE": SITE_NL + a } : {}), ...(f ? { "fr-FR": SITE_FR + f } : {}), "x-default": SITE_FR + chemin };
}
