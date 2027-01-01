// Une ligne par fiche d'un site, avec les règles du site lui-même (src/lib). Lancé par scripts/audit-catalogue.mjs dans le dossier du site :
// node --import <…>/scripts/charge-ts.mjs <…>/scripts/audit-site.mjs <fichier JSON à écrire>
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const I = (f) => import(pathToFileURL(path.join(process.cwd(), "src", "lib", f)).href);
const [{ allProducts, stale }, { offers, best }, { groupe, chefs }, { ficheOuverte }, { isolee }, { ORDRE, lire }] = await Promise.all(["data.ts", "offers.ts", "variantes.ts", "fiche-ouverte.ts", "prix-fiable.ts", "axes.ts"].map(I));
const tetes = new Set(), vives = allProducts().filter((p) => !stale(p)); for (const p of chefs(vives)) tetes.add(p.id);
const l = allProducts().map((p) => {
  const perimee = stale(p), o = offers(p), st = o.filter((x) => x.stock), g = perimee ? undefined : groupe(p);
  // Un état et un seul par fiche, du moins utile au plus utile.
  const etat = perimee ? "perimee" : !st.length ? "sans-stock" : !st.some((x) => x.aff) ? "sans-lien" : new Set(st.map((x) => x.id)).size > 1 ? "comparee" : isolee(p) ? "bol-seul" : "un-magasin";
  const axes = g ? lire(p.name, p.category).axes : undefined;
  return { id: p.id, m: p.merchant, k: p.category, n: p.name, etat, prix: best(p).price, magasins: new Set(st.map((x) => x.id)).size, ouverte: !perimee && ficheOuverte(p), carte: tetes.has(p.id), g: g?.id, sig: axes && ORDRE.map((a) => axes[a] ?? "").join("|") };
});
fs.writeFileSync(process.argv[2], JSON.stringify(l));
