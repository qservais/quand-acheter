// Langue d'un nom de produit : mots propres au français ou au néerlandais, tirés de nos propres textes (config/mots-langues.json).
// node scripts/langues-noms.mjs --lexique   → refait config/mots-langues.json (fiches techniques en français, titres néerlandais de bol, textes du site)
// Un mot n'y est que s'il est au moins 8 fois plus fréquent dans une langue que dans l'autre : ni marque, ni mot commun aux deux.
import fs from "node:fs";
import path from "node:path";
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), F = path.join(R, "config", "mots-langues.json"), J = (f) => JSON.parse(fs.readFileSync(path.join(R, f), "utf8"));
// Mots entiers seulement : ni référence (« ET-2921 »), ni mot collé à un chiffre.
export const mots = (t) => String(t ?? "").toLowerCase().normalize("NFC").replace(/œ/g, "oe").replace(/[’'´]/g, " ").match(/(?<![\p{L}\d-])\p{L}{3,}(?![\p{L}\d]|-\d)/gu) ?? [];
// Mots français qui sont aussi des noms de gammes, des mots anglais ou des mots de parfumerie, courants dans un titre néerlandais correct.
const NEUTRES = new Set(("main four dessert suite giga son grand grande voyage tube texture sera tours respect options styles fusion station installation notes instructions collections solutions expression expressions excellence performance essence classe table menu confort confiance pure homme femme eau toilette extrait vie ville noire amour " +
  "fontaine chemin rouge rose point blanche belle petite petit ligne silence absolu absolue mode standard version code type photo format unique induction compatible charge prise min max sim public modes points pieces force sense suites simple double triple minute minutes heures distance face " +
  "nature animaux natures plus page pages image images date dates place places nuit maison magique magnifique cuisine gourmet savoir tourelles quotidien mont mini lot pass sports technologie animal principal original veterinary digestive urinary nourriture platine liebherr tamron " +
  "les des est par car and the with for pro non net art set out air oil men you she her his one two six bar sol sel mer air cou dos sec dur aux").split(" "));
let lex = null;
const lexique = () => lex ??= (() => { const d = JSON.parse(fs.readFileSync(F, "utf8")); return { fr: new Set(d.fr), nl: new Set(d.nl) }; })();
// Mots d'une autre langue dans un nom ; ceux de la marque ne comptent pas.
export const motsDe = (langue, nom, marque) => { const m = new Set(mots(marque)), s = lexique()[langue]; return mots(nom).filter((w) => s.has(w) && !m.has(w)); };
function construire() {
  const fr = new Map(), nl = new Map(), n = { fr: 0, nl: 0 }, add = (k, t, x = 1) => { for (const w of mots(t)) { const m = k === "fr" ? fr : nl; m.set(w, (m.get(w) ?? 0) + x); n[k] += x; } };
  for (const f of fs.readdirSync(path.join(R, "data/specs"))) for (const x of Object.values(J(`data/specs/${f}`))) { add("fr", x.d); for (const [g, l] of x.g ?? []) { add("fr", g); for (const [a, b] of l) { add("fr", a); add("fr", b); } } }
  for (const f of fs.readdirSync(path.join(R, "nl")).filter((x) => x.endsWith(".json"))) for (const v of Object.values(J(`nl/${f}`))) if (typeof v === "string" && / /.test(v)) add("nl", v, 5);
  const tn = new Map(), tf = new Map(), compte = (m, t) => { for (const w of new Set(mots(t))) m.set(w, (m.get(w) ?? 0) + 1); };
  for (const [nom, , , derive] of Object.values(J("data/nl.json").p)) if (nom && !derive) { add("nl", nom); compte(tn, nom); }
  for (const f of fs.readdirSync(path.join(R, "data/products"))) compte(tf, J(`data/products/${f}`).name);
  const pm = (k, w) => ((k === "fr" ? fr : nl).get(w) ?? 0) / n[k] * 1e6, ok = (w) => !NEUTRES.has(w);
  // Mots néerlandais égarés dans des fiches techniques françaises (« waardoor », « teksten »).
  const a = [...fr].filter(([w, c]) => ok(w) && !/ij|aa|uu|voor|teksten/.test(w) && (c >= 20 || /[à-ÿ]/.test(w) && c >= 8) && pm("fr", w) >= 8 * (pm("nl", w) + 0.3) && (tn.get(w) ?? 0) <= Math.max(/[à-ÿ]/.test(w) ? 3 : 1, (tf.get(w) ?? 0) * 0.03)).map(([w]) => w);
  // Néerlandais : absent des descriptions françaises, et bien plus fréquent dans les titres néerlandais que dans les noms français (une marque y est autant).
  const b = [...nl].filter(([w]) => ok(w) && (tn.get(w) ?? 0) >= 4 && pm("nl", w) >= 20 * (pm("fr", w) + 0.3) && (tn.get(w) ?? 0) >= 4 * (tf.get(w) ?? 0)).map(([w]) => w);
  fs.writeFileSync(F, JSON.stringify({ fr: a.sort(), nl: b.sort() }).replace(/,"/g, ',\n"') + "\n"); console.log(`[langues] ${a.length} mots français, ${b.length} mots néerlandais`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname && process.argv.includes("--lexique")) construire();
