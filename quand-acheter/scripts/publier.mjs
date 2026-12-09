// Construction. Chez Cloudflare (CF_PAGES), on récupère les pages déjà construites par GitHub Actions, vérifiées par leur empreinte ;
// si elles manquent, on construit tout sur place comme avant.
import fs from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
const run = (c) => execSync(c, { stdio: "inherit" });
// Deux projets Cloudflare sur ce même dossier : celui de wanneerkopen.com a la variable LANGUE=nl.
const NL = process.env.LANGUE === "nl";
async function recuperer() {
  if (!process.env.CF_PAGES || !fs.existsSync("publication.json")) return false;
  const d = JSON.parse(fs.readFileSync("publication.json", "utf8")), { fichier, sha256 } = (NL ? d.nl : d) ?? {};
  if (!(NL ? /^site-nl-\d+\.tar\.gz$/ : /^site-\d+\.tar\.gz$/).test(fichier ?? "") || !/^[0-9a-f]{64}$/.test(sha256 ?? "")) return false;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(`https://github.com/qservais/quand-acheter/releases/download/site/${fichier}`, { signal: AbortSignal.timeout(240000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const h = createHash("sha256"), f = fs.createWriteStream("/tmp/site.tar.gz");
      for await (const b of r.body) { h.update(b); if (!f.write(b)) await new Promise((k) => f.once("drain", k)); }
      await new Promise((k) => f.end(k));
      if (h.digest("hex") !== sha256) throw new Error("empreinte différente");
      fs.rmSync("out", { recursive: true, force: true }); fs.mkdirSync("out"); run("tar -xzf /tmp/site.tar.gz -C out");
      if (!fs.existsSync("out/index.html")) throw new Error("index absent");
      console.log(`Pages construites par GitHub : ${fichier}`); return true;
    } catch (e) { console.log("Récupération :", String(e)); await new Promise((k) => setTimeout(k, 8000)); }
  }
  return false;
}
// Aperçus de branche (une par PR) : Cloudflare ne fait qu'une construction à la fois, et chaque aperçu complet (16 000 pages
// à télécharger puis déposer) retardait d'autant la vraie publication. Les aperçus ne contiennent donc plus qu'une page.
if (process.env.CF_PAGES && process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== "main") {
  fs.rmSync("out", { recursive: true, force: true }); fs.mkdirSync("out");
  fs.writeFileSync("out/index.html", "<!doctype html><meta charset=utf-8><title>Aperçu</title><p>Aperçu de branche désactivé : le site est publié depuis main.");
  console.log(`Aperçu ${process.env.CF_PAGES_BRANCH} : page unique.`); process.exit(0);
}
// Secours Pages arrêté (15 décembre 2026, voir FIN_PAGES dans .github/workflows/publier.yml) : publication.json porte « pages: false »
// et Cloudflare Pages ne construit plus rien (une construction complète y dépasserait de toute façon la limite de 20 minutes).
if (process.env.CF_PAGES && fs.existsSync("publication.json") && JSON.parse(fs.readFileSync("publication.json", "utf8")).pages === false) {
  fs.rmSync("out", { recursive: true, force: true }); fs.mkdirSync("out");
  fs.writeFileSync("out/index.html", "<!doctype html><meta charset=utf-8><title>Secours arrêté</title><p>Le site est servi par Cloudflare Workers.");
  console.log("Secours Pages arrêté : page unique."); process.exit(0);
}
// Les fonctions propres au site néerlandais remplacent celles du site français avant leur mise en ligne.
if (NL) for (const [f, c] of (await import("../nl/patchs.mjs")).FICHIERS) if (f.startsWith("functions/")) fs.writeFileSync(f, c);
if (!(await recuperer())) { run(NL ? "npm run construire:nl" : "npm run construire"); if (NL) { fs.rmSync("out", { recursive: true, force: true }); fs.cpSync(".nl/out", "out", { recursive: true }); } }
