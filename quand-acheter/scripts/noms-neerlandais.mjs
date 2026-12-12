// Liste les fiches bol dont le nom affiché sur le site français contient encore du néerlandais, pour compléter config/noms-fr.json.
// node scripts/noms-neerlandais.mjs            → une ligne par fiche : id, rayon, mots suspects, nom
// node scripts/noms-neerlandais.mjs fichier.json → la même liste en JSON, avec le titre néerlandais complet
// Un mot est jugé néerlandais s'il est bien plus fréquent dans les titres néerlandais de bol que dans les noms français : aucun dictionnaire à tenir.
import fs from "node:fs";
import path from "node:path";
import { couleursFr, motsFr, propre, virguleTete } from "../config/noms-nl.mjs";
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), lire = (f) => JSON.parse(fs.readFileSync(path.join(R, f), "utf8"));
const nl = lire("data/nl.json").p ?? {}, faits = lire("config/noms-fr.json"), mots = (t) => t.toLowerCase().match(/\p{L}{2,}/gu) ?? [];
// Mots anglais ou de marque, fréquents dans les deux langues.
const ANGLAIS = new Set("in all camera laptop subwoofer app body stick ear band bank open soundbar hdd noise router keyboard wand case timer reader hybrid arm compressor walking speaker speakers stereo cartridge warm sensor adapter gray cancelling multicooker touchscreen filter class bed toaster model trap headset capsule make native computer titanium alarm dimensity breed oven meubel volt liter per inch bundel door dames horloge".split(" "));
const bol = fs.readdirSync(path.join(R, "data/products")).filter((f) => f.startsWith("bol-")).map((f) => lire(`data/products/${f}`)).map((p) => ({ id: p.id, cat: p.category, nom: propre(virguleTete(couleursFr(p.name))), titreNl: nl[p.id]?.[0] ?? null }));
const fr = new Map(), ne = new Map(), compte = (m, t) => { for (const w of new Set(mots(t))) m.set(w, (m.get(w) ?? 0) + 1); };
for (const p of bol) { compte(fr, p.nom); if (p.titreNl) compte(ne, p.titreNl); }
const suspect = (w) => !ANGLAIS.has(w) && (ne.get(w) ?? 0) >= 3 && (ne.get(w) ?? 0) >= 4 * (fr.get(w) ?? 0);
const l = bol.filter((p) => faits[p.id]?.[0] !== p.nom).map((p) => ({ ...p, indices: [...new Set(mots(motsFr(p.nom)).filter(suspect))] })).filter((p) => p.indices.length);
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(l, null, 1)); else for (const p of l) console.log(`${p.id} | ${p.cat} | ${p.indices.join(", ")} | ${p.nom}`);
console.log(`[noms] ${bol.length} fiches bol, ${Object.keys(faits).length} noms traduits, ${l.length} à regarder`);
