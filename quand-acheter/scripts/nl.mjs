// Fabrique le site néerlandais (wanneerkopen.com) dans .nl/ : même code, textes et adresses remplacés par nl/textes.json.
// Une seule source : le site français. Un texte ajouté en français et pas encore traduit est signalé (et bloque avec STRICT=1).
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { SEGMENTS, RAYONS as CATS, GUIDES, FAMILLES, MORCEAUX } from "../config/adresses-nl.mjs";
const RAYONS = { ...CATS, ...GUIDES, ...FAMILLES };
const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), DEST = path.join(RACINE, ".nl");
// nl/textes.json, plus un fichier par facing de rayon (nl/textes-<famille>.json).
const TEXTES = Object.assign({}, ...["textes.json", ...fs.readdirSync(path.join(RACINE, "nl")).filter((f) => /^textes-[\w-]+\.json$/.test(f)).sort()].map((f) => JSON.parse(fs.readFileSync(path.join(RACINE, "nl", f), "utf8"))));
const { PATCHS, FICHIERS } = await import("../nl/patchs.mjs");
const SEG = new RegExp(`(?<=(?:^|[^\\\\a-z@.])\\\\?/)(${Object.keys(SEGMENTS).sort((a, b) => b.length - a.length).join("|")})(?=\\\\?/|\\.xml|[?#"\`]|$)`, "g");
const adresse = (t) => { if (Object.hasOwn(RAYONS, t)) return RAYONS[t]; if (/\s/.test(t) && !t.includes("/")) return t; let x = t.replace(SEG, (s) => SEGMENTS[s]); if (!/\s/.test(x)) for (const [a, b] of MORCEAUX) x = x.replaceAll(a, b); return x; };
const regex = (t) => t.replace(/\bGo\|To\|GB\|TB\b/g, "Go|To|GB|TB").replace(/\bGo\|To\b(?!\|GB)/g, "Go|To|GB|TB").replace(/\bgo\|to\b/g, "go|to|gb|tb").replace(/\bpouces\?/g, "(?:pouces?|inch)").replace(/\bpouces\b(?![|?])/g, "(?:pouces|inch)").replace(SEG, (s) => SEGMENTS[s]);
const manque = new Map(), vus = new Set();
const lettres = (t) => /[A-Za-zÀ-ÿ]{2}|à|^\d+ j$/.test(t.replace(/\{\d+\}/g, ""));
// Un texte montré au visiteur : phrase, mot accentué ou mot à majuscule initiale. Le reste (classes, clés, codes) n'est pas traduit.
const code = /^(use client|\(function.*|[A-Z][a-zA-Z]+List|Content-Type|.*charset=.*|\(.*(?:width|motion).*|[.#][\w-].*|M?\d*[MmLlHhVvCcSsZz0-9 .,-]+)$/;
const visible = (t) => /^\d+ j$/.test(t) || lettres(t) && !code.test(t) && !/^https?:\/\//.test(t) && !/^[a-z0-9:_/.?=&#-]+$/.test(t) && (/[À-ÿ’]/.test(t) || /\s\S/.test(t.trim()) || /^\s*[A-ZÀ-Ý][a-zà-ÿ]/.test(t) || /^ /.test(t));
// Une espace insécable ajoutée en français (« : », « ? », « € ») ne détache pas un texte de sa traduction : la clé est aussi cherchée sans elles.
const SANS_INSECABLE = new Map(Object.entries(TEXTES).map(([k, v]) => [k.replaceAll("\u00a0", " "), v]));
function chercher(f, k, force) { if (f === 'config/icons.mjs' || f === 'src/lib/logos-marques.ts') return undefined; const t = TEXTES[`${f}::${k}`] ?? TEXTES[k] ?? (k.includes("\u00a0") ? SANS_INSECABLE.get(k.replaceAll("\u00a0", " ")) : undefined); if (t !== undefined) { vus.add(k); return t; } if (force || visible(k)) { if (!manque.has(k)) manque.set(k, f); } return undefined; }
const jsxNet = (t) => { const l = t.split(/\r\n|\n|\r/); if (l.length === 1) return t; return l.map((x, i) => { let y = x.replace(/\t/g, " "); if (i > 0) y = y.replace(/^ +/, ""); if (i < l.length - 1) y = y.replace(/ +$/, ""); return y; }).filter(Boolean).join(" "); };
function transformer(f, src) {
  for (const [fi, a, b] of PATCHS) if (fi === f) { if (!src.includes(a)) throw new Error(`nl/patchs.mjs : « ${a.slice(0, 80)} » introuvable dans ${f}`); src = src.replaceAll(a, b); }
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : f.endsWith(".ts") ? ts.ScriptKind.TS : ts.ScriptKind.JS), F = ts.factory;
  const res = ts.transform(sf, [(ctx) => {
    // « {1~en} » : l'expression 1, où la marque du pluriel "s" devient "en".
    const plur = (e, x) => { const g = (n) => ts.isStringLiteral(n) && n.text === "s" ? F.createStringLiteral(x) : ts.visitEachChild(n, g, ctx); return g(e); };
    const morceaux = (t) => t.split(/(\{\d+(?:~[^}]*)?\})/).filter((x) => x !== "").map((x) => { const m = x.match(/^\{(\d+)(?:~([^}]*))?\}$/); return m ? { i: Number(m[1]), x: m[2] } : { t: x }; });
    const v = (n) => {
      if (ts.isImportDeclaration(n) || ts.isLiteralTypeNode(n) && !estAxe(n)) return n;
      // Gabarit étiqueté (String.raw d'une expression régulière, config/merchants.mjs SUIVI) : laissé tel quel. Recréé, il perd ses « \ » et la règle des liens rémunérés ne reconnaît plus Awin ni Daisycon.
      if (ts.isTaggedTemplateExpression(n)) return n;
      // Ponctuation néerlandaise : pas d'espace avant « : ; ? ! ». Une espace écrite en dur dans le JSX ({"\u00a0"}: ou {" "}:), hors des textes du dictionnaire, disparaît.
      if (ts.isJsxExpression(n) && n.expression && ts.isStringLiteral(n.expression) && /^[ \u00a0\u202f]$/.test(n.expression.text) && n.parent && (ts.isJsxElement(n.parent) || ts.isJsxFragment(n.parent))) {
        const ch = n.parent.children, s = ch[ch.indexOf(n) + 1]; if (s && ts.isJsxText(s) && /^[:;?!]/.test(s.text)) return F.createJsxExpression(undefined, F.createStringLiteral("")); }
      if (ts.isJsxElement(n) || ts.isJsxFragment(n)) {
        const ch = n.children, brut = []; let k = "", a = false;
        for (const c of ch) { if (ts.isJsxText(c)) { const t = jsxNet(c.text); if (lettres(t)) a = true; k += t; } else if (ts.isJsxExpression(c) && !c.expression) continue; else if (ts.isJsxExpression(c) && ts.isStringLiteral(c.expression) && !/^\s*$/.test(c.expression.text)) { k += c.expression.text; a ||= lettres(c.expression.text); } else if (ts.isJsxExpression(c) && ts.isStringLiteral(c.expression)) k += c.expression.text; else { k += `{${brut.length}}`; brut.push(c); } }
        if (a) { const t = chercher(f, k, true); if (t !== undefined) {
          const kids = morceaux(t).map((m) => m.t !== undefined ? F.createJsxExpression(undefined, F.createStringLiteral(decode(m.t))) : (() => { const c = ts.visitNode(brut[m.i], v); return m.x !== undefined ? plur(c, m.x) : c; })());
          if (ts.isJsxFragment(n)) return F.updateJsxFragment(n, n.openingFragment, kids, n.closingFragment);
          return F.updateJsxElement(n, ts.visitNode(n.openingElement, v), kids, n.closingElement); } }
      }
      if (ts.isTemplateExpression(n)) {
        const k = n.head.text + n.templateSpans.map((s, i) => `{${i}}${s.literal.text}`).join(""), t = chercher(f, k);
        if (t !== undefined) { const m = morceaux(t); let head = "", spans = [], cur = null; for (const x of m) { if (x.t !== undefined) { if (cur) cur.t += x.t; else head += x.t; } else { let e = ts.visitNode(n.templateSpans[x.i].expression, v); if (x.x !== undefined) e = plur(e, x.x); cur = { e, t: "" }; spans.push(cur); } }
          if (!spans.length) return F.createNoSubstitutionTemplateLiteral(head); return F.createTemplateExpression(F.createTemplateHead(head), spans.map((s, i) => F.createTemplateSpan(s.e, i === spans.length - 1 ? F.createTemplateTail(s.t) : F.createTemplateMiddle(s.t)))); }
        return F.createTemplateExpression(F.createTemplateHead(adresse(n.head.text)), n.templateSpans.map((s, i) => F.createTemplateSpan(ts.visitNode(s.expression, v), (i === n.templateSpans.length - 1 ? F.createTemplateTail : F.createTemplateMiddle)(adresse(s.literal.text)))));
      }
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
        const p = n.parent, attr = p && ts.isJsxAttribute(p) ? p.name.getText() : "";
        // Jamais traduits non plus : les attributs qui citent un id (id lui-même n'est pas traduit). Avec « "ou": "of" » au dictionnaire,
        // <section aria-labelledby="ou"> devenait aria-labelledby="of" sur chaque fiche néerlandaise, sans aucun id="of" dans la page.
        // Vaut aussi pour une valeur conditionnelle : aria-describedby={err ? "enc-m" : undefined}, href={x ? "#qa-prix" : "#qa-modeles"}.
        if (/^(className|id|type|rel|name|role|d|viewBox|fill|stroke|method|target|as)$/.test(attr)) return n;
        let a = p; while (a && (ts.isConditionalExpression(a) || ts.isParenthesizedExpression(a) || ts.isJsxExpression(a))) a = a.parent;
        const ref = a && ts.isJsxAttribute(a) ? a.name.getText() : "";
        if (/^(aria-labelledby|aria-describedby|aria-controls|aria-owns|aria-activedescendant|htmlFor|for|popoverTarget|commandfor)$/.test(ref) || ref === "href" && n.text.startsWith("#")) return n;
        // Types schema.org (« "@type": "Article" ») : des noms fixes, jamais traduits (« Artikel » n'existe pas pour Google).
        if (p && ts.isPropertyAssignment(p) && p.initializer === n && ts.isStringLiteral(p.name) && /^@(type|context)$/.test(p.name.text)) return n;
        // « LANGUE === "fr" » : la comparaison garde le code de langue d'origine, sinon elle devient vraie sur ce site (textes.json traduit "fr" en "nl").
        if (p && ts.isBinaryExpression(p) && /^[!=]==?$/.test(p.operatorToken.getText()) && [p.left, p.right].some((x) => ts.isIdentifier(x) && x.text === "LANGUE")) return n;
        const t = chercher(f, n.text); const x = t ?? adresse(n.text); if (x === n.text) return n;
        return attr ? F.createStringLiteral(x) : ts.isNoSubstitutionTemplateLiteral(n) ? F.createNoSubstitutionTemplateLiteral(x) : F.createStringLiteral(x);
      }
      if (ts.isRegularExpressionLiteral(n)) { const x = regex(n.text); return x === n.text ? n : F.createRegularExpressionLiteral(x); }
      if (ts.isPropertyAssignment(n) && ts.isIdentifier(n.name) && Object.hasOwn(RAYONS, n.name.text) && RAYONS[n.name.text] !== n.name.text) return F.createPropertyAssignment(F.createStringLiteral(RAYONS[n.name.text]), ts.visitNode(n.initializer, v));
      return ts.visitEachChild(n, v, ctx);
    };
    return (s) => ts.visitNode(s, v);
  }]);
  return ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(res.transformed[0]);
}
const decode = (t) => t.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
// Types littéraux « Taille » | « Écran » : traduits avec le reste pour que le code reste cohérent.
const estAxe = (n) => ts.isStringLiteral(n.literal) && (Object.hasOwn(TEXTES, n.literal.text));
const IGNORES = new Set(["node_modules", ".next", "out", ".nl", ".france", "data", "nl", "france", "extension"]);
fs.rmSync(path.join(DEST, "src"), { recursive: true, force: true }); fs.rmSync(path.join(DEST, "config"), { recursive: true, force: true }); fs.rmSync(path.join(DEST, "functions"), { recursive: true, force: true }); fs.mkdirSync(DEST, { recursive: true });
const LANGUE = /^(src\/|config\/(categories|families|icons|site|merchants|sellers|bannieres|partenaires|consommations|types-produit|mots-recherche)\.mjs$)/;
// Filles du silo soldes pas encore traduites : absentes du site néerlandais, liens réservés au français (LANGUE, src/components/SoldesSilo.tsx), hors sitemap.
const PAS_NL = new Set(["src/app/soldes/dates", "src/app/soldes/periode-d-attente", "src/app/soldes/vraies-promos", "src/app/soldes/magasins",
  // Hub du silo Apple (docs/seo/2026-12-17-silos-quand-acheter.md) : pas encore traduit.
  "src/app/quand-acheter/apple",
  // Page d’entrée du silo électroménager (src/lib/silo-electro.ts) : pas encore traduite.
  "src/app/quand-acheter/electromenager"]);
const copier = (d) => { for (const e of fs.readdirSync(path.join(RACINE, d), { withFileTypes: true })) {
  const r = path.posix.join(d, e.name); if (!d && (IGNORES.has(e.name) || /\.(png|tsbuildinfo)$/.test(e.name) || !/^(src|config|public|functions|worker|scripts|package\.json|tsconfig\.json|next\.config\.ts|next-env\.d\.ts)$/.test(e.name))) continue;
  if (r === "src/app/fr" || PAS_NL.has(r)) continue; // Section France : seulement sur quandacheter.com (config/marchands-fr.mjs est copié : src/lib/pays.ts le lit, sans rien afficher ici).
  if (e.isDirectory()) { copier(r); continue; }
  let cible = r; if (r.startsWith("src/app/")) cible = r.split("/").map((s) => { const x = s.replace(/\.xml$/, ""); return Object.hasOwn(SEGMENTS, x) ? s.replace(x, SEGMENTS[x]) : s; }).join("/");
  const de = path.join(RACINE, r), a = path.join(DEST, cible); fs.mkdirSync(path.dirname(a), { recursive: true });
  // Les fichiers de test (*.test.mjs) sont copiés tels quels : leurs phrases ne sont pas des textes du site.
  if (LANGUE.test(r) && /\.(tsx?|mjs)$/.test(r) && !r.endsWith(".d.ts") && !/\.test\.mjs$/.test(r)) fs.writeFileSync(a, transformer(r, fs.readFileSync(de, "utf8")));
  else if (r === "public/_headers") fs.writeFileSync(a, fs.readFileSync(de, "utf8").replace(SEG, (s) => SEGMENTS[s]));
  else fs.copyFileSync(de, a);
} };
copier("");
for (const [f, c] of FICHIERS) { const a = path.join(DEST, f); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, c); }
if (!fs.existsSync(path.join(DEST, "data"))) fs.symlinkSync(path.join("..", "data"), path.join(DEST, "data"));
// Règles de l'extension Chrome (extension/src/commun.mjs), lues par les pages /extensie/, /privacy/ et les fichiers /api/ext/.
if (!fs.existsSync(path.join(DEST, "extension"))) fs.symlinkSync(path.join("..", "extension"), path.join(DEST, "extension"));
const oublies = [...manque].filter(([k]) => visible(k) || true);
if (process.env.CLES) fs.writeFileSync(process.env.CLES, JSON.stringify(oublies, null, 1));
console.log(`[nl] ${vus.size} textes traduits, ${oublies.length} manquants`); if (oublies.length) console.log(oublies.slice(0, Number(process.env.NL_TOUT) || 15).map(([k, f]) => `  ${f} : ${k.slice(0, 100)}`).join("\n"));
if (process.env.STRICT && oublies.length) process.exit(1);
// Garde-fou : la règle des liens rémunérés doit survivre à la traduction. Le 22/12/2026, SUIVI (String.raw) sortait d'ici sans ses « \ » :
// wanneerkopen.com n'émettait plus aucun lien Awin ni Daisycon. Mieux vaut une construction en échec qu'un site sans lien payé.
{ const { estSuivi } = await import(`${path.join(DEST, "config", "merchants.mjs")}?${Date.now()}`);
  for (const u of ["https://www.awin1.com/cread.php?awinmid=85165&awinaffid=1&ued=x", "https://jdt8.net/c/?si=17333&li=1", "https://partner.bol.com/click/click?p=2"]) if (!estSuivi(u)) throw new Error(`[nl] lien rémunéré non reconnu après traduction : ${u}`); }
