import fs from "node:fs";
import path from "node:path";
import { CATEGORIES } from "../../config/categories.mjs";
import { MERCHANTS } from "../../config/merchants.mjs";
import { verdict, type Verdict } from "./score";

export type Point = { d: string; p: number; s: number; a?: 1 }; // a: prix archivé
export type Product = {
  id: string; slug: string; merchant: string; url: string; category: string; name: string;
  brand: string | null; image: string | null; gtin: string | null; firstSeen: string; lastSeen: string; history: Point[];
};
export type Category = { slug: string; name: string; bestMonths: number[]; why: string; minPrice: number };

const DIR = path.join(process.cwd(), "data", "products");
let cache: Product[] | null = null;

export function allProducts(): Product[] {
  if (cache) return cache;
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json")) : [];
  cache = files.map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Product)
    .filter((p) => p.history?.length)
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return cache;
}
const used = () => new Set(allProducts().map((p) => p.category));
// Seules les catégories qui ont des produits sont affichées.
export const categories = (CATEGORIES as unknown as Category[]).filter((c) => used().has(c.slug));
// Rayons assez fournis pour la navigation ; les autres gardent leur page.
export const navCategories = categories.filter((c) => allProducts().filter((p) => p.category === c.slug).length >= 4);
export const category = (slug: string) => categories.find((c) => c.slug === slug);
export const product = (slug: string) => allProducts().find((p) => p.slug === slug);
export const byCategory = (slug: string) => allProducts().filter((p) => p.category === slug);
export function merchant(id: string) { return MERCHANTS.find((m) => m.id === id)!; }
export const buyUrl = (p: Product) => merchant(p.merchant).affiliate(p.url);
export const withVerdict = (p: Product): Product & { v: Verdict } => ({ ...p, v: verdict(p.history.filter((h) => !h.a), category(p.category)) });
export const meta = (): { lastRun?: string } => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "meta.json"), "utf8")); } catch { return {}; } };
export const indexable = (p: Product) => new Set(p.history.map((h) => h.d)).size >= 3;
export const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
export const MONTHS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
