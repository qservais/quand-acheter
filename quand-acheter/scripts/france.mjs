// Fabrique la variante France (quandacheter.com/fr/) dans .france/ : même code, mêmes textes, toutes les pages sous /fr/.
// Modèle : scripts/nl.mjs (transformation par l'AST TypeScript), sans traduction. Conception : docs/superpowers/specs/2026-12-09-france-fiches-design.md.
// - Les dossiers de src/app/ passent sous src/app/fr/ et les adresses du site prennent le préfixe /fr (« / » → « /fr/ »),
//   sauf /api, /pilote, /partage, /icones et les fichiers de public/, servis par le Worker belge.
// - Les pages propres à la France (src/app/fr/) gardent leur place et gagnent sur leur jumelle belge (accueil, calendrier, soldes, rayons, Black Friday).
// - france/patchs.mjs : pays FR (offres des magasins qui livrent la France, boutiques françaises), soldes françaises, robots, textes propres à la Belgique.
// Après « next build » : `node scripts/france.mjs apres` (depuis .france/) range out/_next sous out/fr/_next (assetPrefix "/fr").
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

if (process.argv[2] === "apres") {
  // Lancé depuis .france/ après la construction.
  const out = path.resolve("out");
  if (!fs.existsSync(path.join(out, "fr", "index.html"))) { console.error("[france] out/fr/index.html manquant"); process.exit(1); }
  fs.rmSync(path.join(out, "fr", "_next"), { recursive: true, force: true });
  fs.renameSync(path.join(out, "_next"), path.join(out, "fr", "_next"));
  console.log("[france] out/_next rangé sous out/fr/_next");
  // Fichier témoin : le job « neuf » de publier.yml le lit sur quandacheter.com/fr/ pour savoir si la variante est en ligne (FRANCE_EN_LIGNE, src/lib/france.ts).
  fs.writeFileSync(path.join(out, "fr", "france-en-ligne.txt"), "quand-acheter-france\n");
  process.exit(0);
}

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), DEST = path.join(RACINE, ".france"), APP = path.join(RACINE, "src", "app");
const { PATCHS, FICHIERS } = await import("../france/patchs.mjs");
// Servis par le Worker belge, jamais construits ici.
const RETIRES = new Set(["api", "partage", "icones", "pilote", ".well-known", "llms.txt", "llms-full.txt", "robots.ts", "manifest.ts"]);
// Pages belges sans équivalent français, pas construites ici (règles belges : période d'attente, prix de référence ; magasins belges).
// Les liens vers elles sont réservés au site belge (src/components/SoldesSilo.tsx, PAYS). Les dates (src/app/soldes/dates) ont leur page France (src/app/fr/soldes/dates).
const BELGES_SEULES = new Set(["src/app/soldes/periode-d-attente", "src/app/soldes/vraies-promos", "src/app/soldes/magasins",
  // Hub du silo Apple : prix et marchands belges (les familles Apple ont leur page France si elles passent les seuils, src/lib/france.ts).
  "src/app/quand-acheter/apple",
  // Page d’entrée du silo électroménager (src/lib/silo-electro.ts) : site belge seulement.
  "src/app/quand-acheter/electromenager"]);
// Dossiers de routes déplacés sous src/app/fr/ (tous sauf les retirés et fr lui-même).
const DEPLACES = new Set(fs.readdirSync(APP, { withFileTypes: true }).filter((e) => e.isDirectory() && !RETIRES.has(e.name) && e.name !== "fr").map((e) => e.name));
const noms = [...new Set([...DEPLACES].map((n) => n.replace(/\.xml$/, "")))].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
// Une adresse du site : « / » puis un segment de route, sauf après une lettre, un point ou @ (autre domaine, fichier, e-mail).
const SEG = new RegExp(`(?<=(?:^|[^\\\\a-z@.])\\\\?/)(${noms.join("|")})(?=\\\\?/|\\.xml|[?#"\`]|$)`, "g");
export const prefixe = (t) => t.replace(SEG, "fr/$1");

// Emplacement dans .france/ d'un fichier du dépôt (chemin relatif à quand-acheter/).
function deplacer(r) {
  const p = r.split("/");
  if (p[0] === "src" && p[1] === "app" && p.length > 3 && DEPLACES.has(p[2])) return ["src", "app", "fr", ...p.slice(2)].join("/");
  if (r === "src/app/page.tsx" || r === "src/app/sitemap.ts") return `src/app/fr/${p[2]}`;
  return r;
}
// Imports relatifs d'un fichier déplacé (ou vers un fichier déplacé) : recalculés depuis la nouvelle place.
function imports(r, src) {
  const ici = path.posix.dirname(r), la = path.posix.dirname(deplacer(r));
  return src.replace(/((?:from|import)\s*\(?\s*)(["'])(\.\.?\/[^"']+)\2/g, (m, a, q, spec) => {
    const cible = path.posix.normalize(path.posix.join(ici, spec)), neuve = deplacer(cible);
    if (neuve === cible && la === ici) return m;
    let x = path.posix.relative(la, neuve); if (!x.startsWith(".")) x = `./${x}`;
    return `${a}${q}${x}${q}`;
  });
}
const SAUTES = /^(className|id|type|rel|name|role|d|viewBox|fill|stroke|method|target|as|lang|hrefLang|data-m|data-z)$/;
// « / » seul : l'accueil, seulement là où c'est un lien (href, fil d'Ariane « Accueil »).
const racine = (n) => { const p = n.parent; if (!p) return false;
  if (ts.isJsxAttribute(p) && p.name.getText() === "href") return true;
  if (ts.isPropertyAssignment(p) && /^(href|path)$/.test(p.name.getText())) return true;
  return ts.isArrayLiteralExpression(p) && p.elements.some((e) => ts.isStringLiteral(e) && e.text === "Accueil"); };
function transformer(f, src) {
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : f.endsWith(".ts") ? ts.ScriptKind.TS : ts.ScriptKind.JS), F = ts.factory;
  let n0 = 0;
  const res = ts.transform(sf, [(ctx) => {
    const v = (n) => {
      if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isLiteralTypeNode(n)) return n;
      if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) return n;
      if (ts.isTemplateExpression(n)) {
        // `${SITE_URL}/` dans un fil d'Ariane (item) : l'accueil France.
        const item = n.parent && ts.isPropertyAssignment(n.parent) && n.parent.name.getText() === "item";
        const lit = (t, i) => { const x = prefixe(t); return item && i >= 0 && x === "/" && n.templateSpans[i].expression.getText() === "SITE_URL" ? "/fr/" : x; };
        const head = prefixe(n.head.text), spans = n.templateSpans.map((s, i) => F.createTemplateSpan(ts.visitNode(s.expression, v), (i === n.templateSpans.length - 1 ? F.createTemplateTail : F.createTemplateMiddle)(lit(s.literal.text, i))));
        if (head !== n.head.text || spans.some((s, i) => s.literal.text !== n.templateSpans[i].literal.text)) n0++;
        return F.createTemplateExpression(F.createTemplateHead(head), spans);
      }
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
        const p = n.parent, attr = p && ts.isJsxAttribute(p) ? p.name.getText() : "";
        if (SAUTES.test(attr)) return n;
        const x = n.text === "/" ? (racine(n) ? "/fr/" : "/") : prefixe(n.text); if (x === n.text) return n;
        n0++; return ts.isNoSubstitutionTemplateLiteral(n) ? F.createNoSubstitutionTemplateLiteral(x) : F.createStringLiteral(x);
      }
      return ts.visitEachChild(n, v, ctx);
    };
    return (s) => ts.visitNode(s, v);
  }]);
  if (!n0) return src;
  return ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(res.transformed[0]);
}
// Fichiers recopiés tels quels (après correctifs) : pages France et calcul des correspondances, déjà écrits avec leurs adresses.
const TELS_QUELS = /^(src\/app\/fr\/|src\/lib\/(france|langue)\.ts$)|\.d\.ts$/;
const utilises = new Set();
function corriger(r, src) {
  for (const [fi, a, b] of PATCHS) if (fi === r) { if (!src.includes(a)) throw new Error(`france/patchs.mjs : « ${a.slice(0, 80)} » introuvable dans ${r}`); src = src.replaceAll(a, b); utilises.add(`${fi}::${a}`); }
  return src;
}

const IGNORES = new Set(["node_modules", ".next", "out", ".nl", ".france", "data", "nl", "france", "extension"]);
for (const d of ["src", "config", "functions", "public", "worker", "scripts"]) fs.rmSync(path.join(DEST, d), { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });
const ecrire = (cible, contenu) => { const a = path.join(DEST, cible); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, contenu); };
// Pages propres à la France d'abord : elles gagnent sur les jumelles belges (sauf le plan du site, voir plus bas).
const propres = new Set();
const parcourir = (d, f) => { for (const e of fs.readdirSync(path.join(RACINE, d), { withFileTypes: true })) { const r = path.posix.join(d, e.name); if (e.isDirectory()) parcourir(r, f); else f(r); } };
parcourir("src/app/fr", (r) => { if (r === "src/app/fr/sitemap.ts") return; propres.add(r); ecrire(r, corriger(r, fs.readFileSync(path.join(RACINE, r), "utf8"))); });
let n = 0;
const copier = (d) => { for (const e of fs.readdirSync(path.join(RACINE, d), { withFileTypes: true })) {
  const r = path.posix.join(d, e.name);
  if (!d && (IGNORES.has(e.name) || /\.(png|tsbuildinfo)$/.test(e.name) || !/^(src|config|public|functions|worker|scripts|package\.json|tsconfig\.json|next\.config\.ts|next-env\.d\.ts)$/.test(e.name))) continue;
  if (r === "src/app/fr" || d === "src/app" && RETIRES.has(e.name) || r === "public/_redirects" || BELGES_SEULES.has(r)) continue;
  if (e.isDirectory()) { copier(r); continue; }
  const cible = deplacer(r); if (propres.has(cible)) continue;
  const de = path.join(RACINE, r);
  if (/\.(tsx?|mjs)$/.test(r) && r.startsWith("src/")) { let s = corriger(r, fs.readFileSync(de, "utf8")); s = imports(r, s); if (!TELS_QUELS.test(r)) s = transformer(r, s); ecrire(cible, s); n++; }
  else if (r === "public/_headers") ecrire(cible, fs.readFileSync(de, "utf8").split("\n").map((l) => /^\/_next\//.test(l) ? `/fr${l}` : /^\//.test(l) && l !== "/*" ? prefixe(l) : l).join("\n"));
  else if (/\.(ts|mjs|js|json)$/.test(r) && PATCHS.some(([fi]) => fi === r)) ecrire(cible, corriger(r, fs.readFileSync(de, "utf8")));
  else { fs.mkdirSync(path.dirname(path.join(DEST, cible)), { recursive: true }); fs.copyFileSync(de, path.join(DEST, cible)); }
} };
copier("");
// Données de l'assistant d'achat construites avec les données françaises, servies sous /fr/api/ par le Worker France.
const ASSISTANT = ["src/app/api/assistant.json/route.ts", "src/app/api/assistant-guides.json/route.ts", "src/app/api/assistant-rayon/[cat]/route.ts",
  // Modèles au-delà des 240 de la page : mêmes prix que les cartes françaises.
  "src/app/api/rayon-suite/[cat]/route.ts",
  // Recherche : seulement les fiches, pages et prix de la France.
  "src/app/api/recherche.json/route.ts", "src/app/api/codes.json/route.ts"];
for (const r of ASSISTANT) ecrire(r.replace("src/app/api/", "src/app/fr/api/"), transformer(r, corriger(r, fs.readFileSync(path.join(RACINE, r), "utf8"))));
for (const [f, c] of FICHIERS) ecrire(f, c);
for (const l of ["data", "extension"]) if (!fs.existsSync(path.join(DEST, l))) fs.symlinkSync(path.join("..", l), path.join(DEST, l));
const oublies = PATCHS.filter(([fi, a]) => !utilises.has(`${fi}::${a}`));
if (oublies.length) { console.error(`[france] correctifs sans fichier : ${oublies.map(([fi]) => fi).join(", ")}`); process.exit(1); }
console.log(`[france] ${n} fichiers source, ${PATCHS.length} correctifs, ${DEPLACES.size} dossiers de routes sous /fr/`);
