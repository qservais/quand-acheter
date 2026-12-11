// Fabrique l'extension Chrome dans extension/dist/ et le zip à téléverser sur le Chrome Web Store (extension/quandacheter-<version>.zip).
//   node extension/construire.mjs                 → version publiée (fichiers lus sur https://quandacheter.com)
//   node extension/construire.mjs --base http://localhost:4392 --sans-zip   → essai local (fichiers /api/ext servis en local)
// Les sites où l'extension s'active viennent de MAGASINS (src/commun.mjs) : une seule liste pour le manifeste, le site et les tests.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { MAGASINS } from "./src/commun.mjs";

export const VERSION = "1.1.0";
const ICI = path.dirname(new URL(import.meta.url).pathname), SRC = path.join(ICI, "src");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "https://quandacheter.com"), DIST = path.resolve(arg("--sortie", path.join(ICI, "dist")));
if (!/^https:\/\/quandacheter\.com$|^http:\/\/localhost:\d+$/.test(BASE)) throw new Error(`--base inattendu : ${BASE}`);

const sites = MAGASINS.flatMap((m) => m.hotes.map((h) => (h === "www.bol.com" ? "https://www.bol.com/be/*" : `https://${h}/*`)));
const manifeste = {
  manifest_version: 3,
  name: "__MSG_nom__",
  short_name: "QuandAcheter",
  description: "__MSG_description__",
  version: VERSION,
  default_locale: "fr",
  homepage_url: "https://quandacheter.com/extension/",
  icons: { 16: "icons/icon-16.png", 32: "icons/icon-32.png", 48: "icons/icon-48.png", 128: "icons/icon-128.png" },
  action: { default_title: "__MSG_titre__", default_popup: "popup/popup.html", default_icon: { 16: "icons/icon-16.png", 32: "icons/icon-32.png" } },
  background: { service_worker: "background.js", type: "module" },
  permissions: ["storage"],
  // Seulement pour télécharger les fichiers partagés /api/ext/ (comparaison sur l'appareil).
  host_permissions: [`${BASE}/api/ext/*`],
  content_scripts: [{ matches: sites, js: ["content.js"], run_at: "document_idle" }],
  // Le site peut seulement demander si l'extension est installée (pour ne plus proposer son encart).
  externally_connectable: { matches: ["https://quandacheter.com/*", "https://wanneerkopen.com/*"] },
  minimum_chrome_version: "116",
};

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, "icons"), { recursive: true });
fs.writeFileSync(path.join(DIST, "manifest.json"), JSON.stringify(manifeste, null, 2) + "\n");
// Script de contenu : un seul fichier classique (les scripts de contenu ne sont pas des modules), commun + lecture + content.
const sansModule = (f) => fs.readFileSync(path.join(SRC, f), "utf8").replace(/^import .*$/gm, "").replace(/^export (const|function|async function) /gm, "$1 ");
fs.writeFileSync(path.join(DIST, "content.js"), `(() => {\n"use strict";\n${sansModule("commun.mjs")}\n${sansModule("lecture.mjs")}\n${fs.readFileSync(path.join(SRC, "content.js"), "utf8")}\n})();\n`);
for (const f of ["commun.mjs", "background.js"]) fs.copyFileSync(path.join(SRC, f), path.join(DIST, f));
fs.writeFileSync(path.join(DIST, "config.js"), `// Fabriqué par construire.mjs.\nexport const BASE = ${JSON.stringify(BASE)};\n`);
fs.cpSync(path.join(ICI, "popup"), path.join(DIST, "popup"), { recursive: true });
fs.cpSync(path.join(ICI, "_locales"), path.join(DIST, "_locales"), { recursive: true });

// Icônes : le logo du site (carré rouge, loupe-horloge). 128 px : dessin de 96 px avec une marge de 16 px, comme le demande le Store.
const logo = (marge) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-marge} ${-marge} ${96 + 2 * marge} ${96 + 2 * marge}"><rect width="96" height="96" rx="20" fill="#e8190c"/><g transform="translate(9 -1)" fill="none" stroke="#fff" stroke-width="13"><path d="M50 42A21 21 0 1 1 8 42A21 21 0 1 1 50 42ZM50 21V66H62V82H74"/></g></svg>`);
for (const [n, m] of [[16, 0], [32, 0], [48, 2], [128, 16]]) await sharp(logo(m * 96 / (n - 2 * m) || 0), { density: 600 }).resize(n, n).png().toFile(path.join(DIST, "icons", `icon-${n}.png`));

if (!process.argv.includes("--sans-zip")) {
  const zip = path.join(ICI, `quandacheter-${VERSION}.zip`);
  fs.rmSync(zip, { force: true });
  execFileSync("zip", ["-r", "-X", "-q", zip, "."], { cwd: DIST });
  console.log(`zip : ${zip} (${fs.statSync(zip).size} octets)`);
}
console.log(`extension ${VERSION} → ${DIST} (${sites.length} sites, fichiers lus sur ${BASE})`);
