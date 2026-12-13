// Recettes du site ami jecuisinequoi.com à proposer sur les pages de rayons cuisine (3 par rayon, les plus rapides).
// Usage : node scripts/recettes-liees.mjs <chemin du dépôt jecuisinequoi, construit>  → data/recettes-liees.json
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dep = process.argv[2];
if (!dep) throw new Error("Chemin du dépôt jecuisinequoi attendu");
const RAYONS = { blenders: ["blender"], mixeurs: ["mixeur plongeant", "mixeur", "hachoir ou mixeur"], "crepieres-gaufriers": ["gaufrier", "poêle à crêpes"], "micro-ondes": ["micro-ondes", "micro-ondes ou casserole"], "grille-pain": ["grille-pain", "grille-pain ou four"], fours: ["four"] };
const index = JSON.parse(readFileSync(join(dep, "out/index-recettes.json"), "utf8")).sort((a, b) => a.temps - b.temps);
const materiel = (slug) => (JSON.parse(readFileSync(join(dep, "contenu/recettes", `${slug}.json`), "utf8")).materiel ?? []).map((m) => m.trim().toLowerCase());
const out = {};
for (const [rayon, noms] of Object.entries(RAYONS)) {
  const l = index.filter((r) => materiel(r.slug).some((m) => noms.includes(m))).slice(0, 3);
  if (l.length === 3) out[rayon] = l.map((r) => ({ titre: r.titre, url: `https://jecuisinequoi.com/recette/${r.slug}/`, temps: r.temps }));
}
writeFileSync("data/recettes-liees.json", JSON.stringify(out, null, 1) + "\n");
console.log(Object.keys(out).join(", "));
