// Lien entre quandacheter.com et wanneerkopen.com : même page, autre langue.
import fs from "node:fs";
import path from "node:path";
import { autrePage, enNeerlandais, OUVERT, SEULS_NL, SITE_FR, SITE_NL, slugDe } from "../../config/langues.mjs";
import { allProducts, byCategory, product, stale } from "./data";
export const LANGUE: "fr" | "nl" = "fr";
const nl = () => (LANGUE as string) === "nl";
export const AUTRE = nl() ? SITE_FR : SITE_NL;
let db: { p: Record<string, [string | null, string]> } | null = null;
const noms = () => db ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "nl.json"), "utf8")); } catch { return { p: {} }; } })()!;
const fiche = (slug: string): string | null => { const p = product(slug) as (ReturnType<typeof allProducts>[number] & { fr?: string }) | undefined; if (!p || stale(p) || SEULS_NL.has(p.merchant) || !enNeerlandais(p, noms())) return null; return nl() ? p.fr ?? null : slugDe(p, noms()); };
const rayonOk = (cat: string) => nl() || byCategory(cat).some((p) => enNeerlandais(p, noms()));
export const autre = (chemin: string): string | null => OUVERT ? autrePage(chemin, !nl(), { rayonOk, fiche }) : null;
export function langues(chemin: string): Record<string, string> | undefined {
  const a = autre(chemin); if (!a) return undefined;
  return nl() ? { "nl-BE": SITE_NL + chemin, "fr-BE": SITE_FR + a } : { "fr-BE": SITE_FR + chemin, "nl-BE": SITE_NL + a };
}
