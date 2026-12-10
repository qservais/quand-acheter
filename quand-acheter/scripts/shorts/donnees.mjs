// Écrit shorts.json depuis les données du dépôt, sans construire le site (même code que /api/shorts.json).
// Sert quand le site en ligne ne sert pas encore /api/shorts.json (branche pas encore publiée).
// Usage : node scripts/shorts/donnees.mjs sortie.json   (depuis quand-acheter/)
import { register } from "node:module";
import { writeFileSync } from "node:fs";
register(new URL("./resolution.mjs", import.meta.url));
const { shorts } = await import("../../src/lib/shorts.ts");
const { meta } = await import("../../src/lib/data.ts");
const { SITE_URL } = await import("../../config/site.mjs");
const d = { jour: meta().lastRun?.slice(0, 10) ?? "", site: SITE_URL, ...shorts(SITE_URL) };
writeFileSync(process.argv[2] ?? "shorts.json", JSON.stringify(d));
console.log(`[shorts] ${d.sujets.length} sujets, ${d.produits.length} produits, Black Friday ${d.blackFriday?.an ?? "aucun"}`);
