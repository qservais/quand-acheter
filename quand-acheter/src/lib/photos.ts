import fs from "node:fs";
import path from "node:path";
import type { Product } from "@/lib/data";
// Photos en grand d'une fiche, la principale d'abord (data/photos.json, rempli par scripts/photos.mjs).
let db: Record<string, string[] | number> | null = null;
const lire = () => db ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "photos.json"), "utf8")); } catch { return {}; } })();
// La plus grande taille que chaque marchand sert à la même adresse.
const grand = (u: string) => u
  .replace(/^https:\/\/image\.coolblue\.nl\/500x500\//, "https://image.coolblue.nl/max/800x800/")
  // Coolblue .be : même règle que .nl (800 px au lieu de 500, vérifié sur image.coolblue.be).
  .replace(/^https:\/\/image\.coolblue\.be\/500x500\//, "https://image.coolblue.be/max/800x800/")
  .replace(/^(https:\/\/www\.ikea\.com\/.+\.(?:jpe?g|png|webp))\?f=(?:xxs|xs|s|m)$/, "$1?f=xl")
  .replace(/^(https:\/\/media\.zooplus\.com\/bilder\/\d+)\/400\//, "$1/800/");
export function photos(p: Product): string[] {
  if (!p.image) return [];
  const x = lire()[p.id];
  if (Array.isArray(x) && x.length) return x;
  // Vanden Borre : « superzoom » (1 200 px) seulement quand elle existe, sinon « zoom » (450 px), toujours présente.
  if (p.image.includes("image.vandenborre.be/WEB/images/products/300/")) return [p.image.replace("/300/", x === 1 ? "/superzoom/" : "/zoom/")];
  return [grand(p.image)];
}
