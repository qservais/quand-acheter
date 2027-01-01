// Lien entre quandacheter.com et wanneerkopen.com : même page, autre langue.
import fs from "node:fs";
import path from "node:path";
import { autrePage, enNeerlandais, MARCHANDS_NL, nomDe, OU, OUVERT, paireNlFr, SEULS_NL, SITE_FR, SITE_NL, slugDe } from "../../config/langues.mjs";
import { allProducts, byCategory, live, product, stale, withVerdict } from "./data";
import { classement } from "./pas-cher";
import { fourchettes } from "./tranches";
import { auPlanFr, jumelleFrOuverte, versBe, versFr } from "./france";
import { duels, GEN, type Duel } from "./versus";
import { clesModeles, SAFE, type Model } from "./models";
import { magasinBF } from "./black-friday";
import { suivis } from "./soldes";
import { extension, formatTcg, PAGE, pageTcg } from "./tcg-pages";
import { slugify, solo } from "./collections";
import { propre } from "../../config/noms-nl.mjs";
import { ouverteNl } from "./fiche-nl";
export const LANGUE: "fr" | "nl" = "fr";
const nl = () => (LANGUE as string) === "nl";
export const AUTRE = nl() ? SITE_FR : SITE_NL;
let db: { p: Record<string, [string | null, string]> } | null = null;
const noms = () => db ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "nl.json"), "utf8")); } catch { return { p: {} }; } })()!;
const fiche = (slug: string): string | null => { const p = product(slug) as (ReturnType<typeof allProducts>[number] & { fr?: string }) | undefined; if (!p || stale(p) || SEULS_NL.has(p.merchant) || !enNeerlandais(p, noms())) return null;
  // Pas de hreflang du site belge vers une fiche néerlandaise fermée aux moteurs (28 800 fiches pointaient vers une page en noindex).
  if (!nl() && !ouverteNl(p)) return null; return nl() ? p.fr ?? null : slugDe(p, noms()); };
// Fiche néerlandaise fermée aux moteurs : pas de hreflang, mais le visiteur y va quand même (<meta name="page-nl">, lu par app/layout.tsx) au lieu de tomber sur l'accueil.
export const ficheNlFermee = (slug: string): string | null => { const p = product(slug); if (nl() || !OUVERT || !p || stale(p) || !enNeerlandais(p, noms()) || ouverteNl(p)) return null;
  const a = autrePage(`/produit/${slug}/`, true, { rayonOk, fiche: () => slugDe(p, noms()), soldesOk, tcgOk, trancheOk, duel, bfOk }); return a ? SITE_NL + a : null; };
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
// Comparatif : l'autre site a le même duel s'il a les deux modèles, c'est-à-dire si l'une de ses fiches porte, dans sa langue, le même nom de
// modèle (même clé que lib/models : rayon, marque, nom sans les specs ni l'année). Les duels sont formés sur ces noms (lib/versus), donc le
// même couple y donne le même comparatif. Les duels entre gammes de marques (« TV Samsung ou TV Sony ») ont des noms traduits : pas de lien.
const surAutre = (p: ReturnType<typeof allProducts>[number]) => nl() ? !SEULS_NL.has(p.merchant) : enNeerlandais(p, noms());
const nomAutre = (p: ReturnType<typeof allProducts>[number]) => nl() ? propre((p as typeof p & { nomFr?: string }).nomFr ?? p.name) : nomDe(p, noms());
let modelesAutre: Set<string> | null = null;
const memeModele = (m: Model) => (modelesAutre ??= new Set(clesModeles(live().filter((p) => SAFE.has(p.category) && surAutre(p)).map((p) => ({ category: p.category, brand: p.brand, name: nomAutre(p) }))))).has(m.cle);
// Duel entre générations : lib/versus associe un modèle à la génération la plus proche qui existe (n − 1, sinon n − 2). Si l'autre site a
// une génération intermédiaire que ce site n'a pas, il forme un autre duel : on refait ce choix sur ses modèles.
const memeGeneration = (d: Duel) => { const base = d.a.base.toLowerCase(), pre = `${d.a.cle.split("|").slice(0, 2).join("|")}|`, b = d.b.cle;
  for (const m of base.matchAll(GEN)) { const n = Number(m[1]); for (const e of [1, 2]) { if (n - e < 1) break; const k = `${pre}${base.slice(0, m.index)}${n - e}${base.slice(m.index! + m[1].length)}`; if (modelesAutre!.has(k)) { if (k === b) return true; break; } } }
  return false; };
const duel = (slug: string) => { const d = duels().find((x) => x.slug === slug); return d && d.kind !== "marques" && memeModele(d.a) && memeModele(d.b) && (d.kind !== "generation" || memeGeneration(d)) ? `${slugify(d.a.full)}${nl() ? OU.fr : OU.nl}${slugify(d.b.full)}` : null; };
// Black Friday d'un magasin : lien entre les deux sites si l'une de leurs fiches communes, publiées en néerlandais (même test des deux côtés,
// data/nl.json), a ce magasin en stock. Le site néerlandais publie aussi des fiches bol sans nom néerlandais : elles ne comptent pas, le site
// français ne les voit pas comme jumelles.
const bfOk = (slug: string) => { const x = magasinBF(slug); return !!x && x.m.items.some((p) => !SEULS_NL.has(p.merchant) && enNeerlandais(p, noms())); };
export const autre = (chemin: string): string | null => OUVERT ? autrePage(chemin, !nl(), { rayonOk, fiche, soldesOk, tcgOk, trancheOk, duel, bfOk }) : null;
// Section France (quandacheter.com/fr/) : fr-FR à côté de fr-BE, dans les deux sens, et nl-BE quand la page belge a sa jumelle néerlandaise (même jeu de langues que sur la page belge).
// Le site néerlandais cite /fr/ quand la page belge le fait (même règle que versFr, lib/france : jumelleFrOuverte, vue depuis l'adresse néerlandaise)
// et que la page /fr/ le cite en retour (paireNlFr), pour que chaque paire hreflang ait son lien retour.
// x-default : la page belge en français, la même sur les trois sites.
// Paire néerlandais ↔ France : seulement pour l'accueil, les pages d'un seul segment et les fiches, où les deux sites font le même calcul.
// Ailleurs (rayons, soldes, sélections, comparatifs, Black Friday d'un magasin), la page /fr/ jugerait sa jumelle néerlandaise sur les seules
// fiches livrées en France et le site néerlandais sur les siennes : les deux calculs divergent, et un lien sans retour est une erreur hreflang.
// La page belge garde ses trois langues : chaque paire avec elle est réciproque.
// (paireNlFr est dans config/langues.mjs : scripts/nl.mjs traduirait ici « /produit/ », alors qu'elle lit toujours l'adresse belge.)
export function langues(chemin: string): Record<string, string> | undefined {
  if (!nl() && chemin.startsWith("/fr/")) { const be = versBe(chemin); if (!be) return undefined; const a = paireNlFr(be) ? autre(be) : null; return { "fr-FR": SITE_FR + chemin, "fr-BE": SITE_FR + be, ...(a ? { "nl": SITE_NL + a } : {}), "x-default": SITE_FR + be }; }
  const a = autre(chemin), f = nl() ? null : versFr(chemin); if (!a && !f) return undefined;
  if (nl()) return { "nl": SITE_NL + chemin, "fr-BE": SITE_FR + a, ...(a && paireNlFr(a) && jumelleFrOuverte(chemin) && auPlanFr("/fr" + a) ? { "fr-FR": SITE_FR + "/fr" + a } : {}), "x-default": SITE_FR + a };
  return { "fr-BE": SITE_FR + chemin, ...(a ? { "nl": SITE_NL + a } : {}), ...(f ? { "fr-FR": SITE_FR + f } : {}), "x-default": SITE_FR + chemin };
}
