// Lien entre quandacheter.com et wanneerkopen.com : même page, autre langue.
import fs from "node:fs";
import path from "node:path";
import { autrePage, enNeerlandais, OUVERT, SEULS_NL, SITE_FR, SITE_NL, slugDe } from "../../config/langues.mjs";
import { allProducts, byCategory, product, stale } from "./data";
import { versBe, versFr } from "./france";
import { suivis } from "./soldes";
export const LANGUE: "fr" | "nl" = "fr";
const nl = () => (LANGUE as string) === "nl";
export const AUTRE = nl() ? SITE_FR : SITE_NL;
let db: { p: Record<string, [string | null, string]> } | null = null;
const noms = () => db ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "nl.json"), "utf8")); } catch { return { p: {} }; } })()!;
const fiche = (slug: string): string | null => { const p = product(slug) as (ReturnType<typeof allProducts>[number] & { fr?: string }) | undefined; if (!p || stale(p) || SEULS_NL.has(p.merchant) || !enNeerlandais(p, noms())) return null; return nl() ? p.fr ?? null : slugDe(p, noms()); };
const rayonOk = (cat: string) => nl() || byCategory(cat).some((p) => enNeerlandais(p, noms()));
// Page soldes d'un rayon : l'autre site l'a aussi s'il y compte au moins 8 de ces produits (même seuil que lib/soldes).
const soldesOk = (cat: string) => suivis(cat).filter((p) => nl() ? !SEULS_NL.has(p.merchant) : enNeerlandais(p, noms())).length >= 8;
export const autre = (chemin: string): string | null => OUVERT ? autrePage(chemin, !nl(), { rayonOk, fiche, soldesOk }) : null;
// Section France (quandacheter.com/fr/) : fr-FR à côté de fr-BE, dans les deux sens. Le site néerlandais n'en parle pas.
export function langues(chemin: string): Record<string, string> | undefined {
  if (!nl() && chemin.startsWith("/fr/")) { const be = versBe(chemin); return be ? { "fr-FR": SITE_FR + chemin, "fr-BE": SITE_FR + be } : undefined; }
  const a = autre(chemin), f = nl() ? null : versFr(chemin); if (!a && !f) return undefined;
  if (nl()) return { "nl-BE": SITE_NL + chemin, "fr-BE": SITE_FR + a };
  return { "fr-BE": SITE_FR + chemin, ...(a ? { "nl-BE": SITE_NL + a } : {}), ...(f ? { "fr-FR": SITE_FR + f } : {}) };
}
