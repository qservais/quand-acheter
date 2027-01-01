// Langue de tous les noms affichés, sur les trois sites : node scripts/audit-langues.mjs [fichier.csv]
// Le site belge et /fr/ partagent les noms français ; wanneerkopen.com a les siens (config/langues.mjs, nomDe). Une fiche est « à revoir » quand son nom
// porte un mot propre à l'autre langue (config/mots-langues.json) ou un mot espagnol, allemand ou italien. Marques, gammes et noms de parfums
// sont exclus autant que possible : le reste se relit à la main (csv : site, rayon, marchand, id, nom, mots).
import fs from "node:fs";
import path from "node:path";
import { MARCHANDS_NL, enNeerlandais, nomDe } from "../config/langues.mjs";
import { couleursFr, motsFr, propre, virguleTete } from "../config/noms-nl.mjs";
import { motsDe } from "./langues-noms.mjs";
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), J = (f) => JSON.parse(fs.readFileSync(path.join(R, f), "utf8"));
const FR = J("config/noms-fr.json"), PARFUM = /parfum|beaute|soin-visage/;
export const nomFr = (p) => { if (p.merchant !== "bol") return propre(p.name.replace(/\s+/g, " ")); const k = propre(virguleTete(couleursFr(p.name))), t = FR[p.id]; return t && t[0] === k ? t[1] : motsFr(k); };
// Mots d'une troisième langue, jamais corrects dans un titre français ou néerlandais.
const AILLEURS = /(?<![\p{L}])(?:auriculares|inal[áa]mbric[oa]s?|freidora|cafetera|aspiradora?|afeitadora|altavo(?:z|ces)|rat[óo]n|c[áa]mara digital|versión|pantalla|negr[oa]s?|grafito|impresora|schwarz|weiss|mit|ohne|akku-\p{L}+|brettspiel|staubsauger|frigitrice|grigio|bianco|nero)(?![\p{L}])/giu;
// Mots du lexique néerlandais courants aussi en français ou en anglais commercial.
const COMMUNS = new Set("speaker speakers headset camera router bank alarm noise cancelling over touchscreen filter soundbar tablet tablets timer cartridge cartridges bed trap gas wand groot liter multicooker multicookers slowcooker contactgrill bundel bundle lamp computer make door expandable trimmer corduroy strip kutas nis laptop laptops monitor haasteren jan van dames model printer start gaming display rvs chip sigature hilinsie europa fog slot duoset actie wat curved horeca compressor maxima starterkit edgy juicer telephone pasta fleece oven crepe thermostaat heatsink meubel plugs towel cheffinger planetaire epilator monoblock nieuwe combideal digitale transparant compatible lavendel airco sodamaker bench stencil het tot voor mens erger niet controle".split(" "));
const COMMUNS_NL = new Set("noir pour wps vxd cdw hwm ses otg osd transmitter support medical tactile angle srgb adf env mil das lit amiron fil avant compose days waves professionnel parfums fragrance".split(" "));
export function verifier(p, db) {
  const o = [], fr = nomFr(p), a = [...new Set([...motsDe("nl", fr, p.brand).filter((w) => !COMMUNS.has(w)), ...(fr.match(AILLEURS) ?? [])])]; if (a.length) o.push(["fr", fr, a]);
  if (MARCHANDS_NL.has(p.merchant) && (p.merchant === "bol" || enNeerlandais(p, db))) { const nl = nomDe({ ...p, name: p.name.replace(/\s+/g, " ") }, db), b = [...new Set([...(PARFUM.test(p.category) ? [] : motsDe("fr", nl, p.brand)).filter((w) => !COMMUNS_NL.has(w)), ...(nl.match(AILLEURS) ?? [])])]; if (b.length) o.push(["nl", nl, b]); }
  return o;
}
export function audit() {
  const db = J("data/nl.json"), l = [], t = { fr: 0, nl: 0, sansNom: 0 }, D = path.join(R, "data/products");
  for (const f of fs.readdirSync(D)) { const p = JSON.parse(fs.readFileSync(path.join(D, f), "utf8")); if (!p?.id) continue; t.fr++; if (MARCHANDS_NL.has(p.merchant)) { t.nl++; if (p.merchant === "bol" && !db.p[p.id]) t.sansNom++; } for (const [site, nom, mots] of verifier(p, db)) l.push({ site, rayon: p.category, marchand: p.merchant, id: p.id, nom, mots }); }
  return { t, l, db };
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const { t, l, db } = audit(), par = (site, k) => Object.entries(l.filter((x) => x.site === site).reduce((m, x) => ({ ...m, [x[k]]: (m[x[k]] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([a, b]) => `${a} ${b}`).join(", ");
  for (const [site, n] of [["fr", t.fr], ["nl", t.nl]]) console.log(`[langues] ${site === "fr" ? "sites français" : "wanneerkopen.com"} : ${n} noms lus, ${l.filter((x) => x.site === site).length} à revoir. Marchands : ${par(site, "marchand")}. Rayons : ${par(site, "rayon")}`);
  const o = Object.values(db.p).reduce((m, e) => ({ ...m, [e[3] ?? "magasin"]: (m[e[3] ?? "magasin"] ?? 0) + 1 }), {}); console.log(`[langues] fiches bol sans nom néerlandais : ${t.sansNom}. Origine des noms néerlandais : ${Object.entries(o).map(([k, v]) => `${k} ${v}`).join(", ")}`);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], "site;rayon;marchand;id;nom;mots\n" + l.map((x) => [x.site, x.rayon, x.marchand, x.id, `"${x.nom.replace(/"/g, '""')}"`, x.mots.join(" ")].join(";")).join("\n") + "\n");
}
