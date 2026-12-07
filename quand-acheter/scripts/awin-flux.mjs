// Flux produits Awin : lu chaque nuit sur notre serveur OVH, juste après le flux bol (serveur/LISEZMOI.md).
// Télécharge le flux de chaque annonceur Awin qui nous a acceptés, garde les codes-barres suivis par le site (eans.txt)
// et écrit awin-flux.json : { genere, flux: {fid: {mid, nom, lignes, gardees} | null}, p: { ean: { mid: [prix, en stock 1|0, url du marchand] } } }.
// Clé : AWIN_FEED_KEY (fichier .env du serveur ; Awin > Outils > Create-a-Feed), passée à curl par son entrée, jamais en argument.
// node awin-flux.mjs          → eans.txt → awin-flux.json (dossier courant)
// node awin-flux.mjs --liste  → flux disponibles (annonceur, statut, nombre de produits)
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import zlib from "node:zlib";
const CLE = process.env.AWIN_FEED_KEY;
if (!CLE) { console.log("[flux awin] AWIN_FEED_KEY absente (fichier .env) : rien à lire."); process.exit(0); }
const BASE = `https://productdata.awin.com/datafeed`;
const COLONNES = "aw_product_id,merchant_id,merchant_name,product_name,merchant_deep_link,search_price,currency,in_stock,stock_status,ean,product_GTIN,upc,condition";
const cle = (e) => String(e).replace(/\D/g, "").replace(/^0+/, "");

// L'adresse contient la clé : curl la lit dans sa configuration, sur l'entrée standard.
function curl(url) {
  const c = spawn("curl", ["-sS", "--fail", "-L", "--retry", "3", "--connect-timeout", "30", "--max-time", "1800", "-K", "-"], { stdio: ["pipe", "pipe", "inherit"] });
  c.stdin.end(`url = "${url.replace(/"/g, '\\"')}"\n`);
  return c;
}
const fin = (c) => new Promise((ok, ko) => c.on("close", (code) => code ? ko(new Error(`curl : code ${code}`)) : ok()));

// Lecteur CSV en flux (séparateur virgule, champs entre guillemets, guillemets doublés).
function lecteur(surLigne) {
  let champ = "", ligne = [], guil = false;
  const pousser = () => { ligne.push(champ); champ = ""; }, finir = () => { pousser(); surLigne(ligne); ligne = []; };
  const lire = (t) => {
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (guil) { if (ch === '"') { if (t[i + 1] === '"') { champ += '"'; i++; } else guil = false; } else champ += ch; continue; }
      if (ch === '"' && champ === "") guil = true;
      else if (ch === ",") pousser();
      else if (ch === "\n") finir();
      else if (ch !== "\r") champ += ch;
    }
  };
  lire.fin = () => { if (champ || ligne.length) finir(); };
  return lire;
}
async function lireCsv(url, gz, surLigne) {
  const c = curl(url), lire = lecteur(surLigne); let source = c.stdout;
  if (gz) { const z = zlib.createGunzip(); c.stdout.pipe(z); source = z; }
  source.setEncoding("utf8");
  source.on("data", (t) => { try { lire(t); } catch (e) { c.kill(); source.destroy(e); } });
  await Promise.all([fin(c), new Promise((ok, ko) => { source.on("end", () => { try { lire.fin(); ok(); } catch (e) { ko(e); } }); source.on("error", ko); })]);
}

// Liste des flux : une ligne par flux, avec l'annonceur et notre statut chez lui.
const flux = []; let tete = null;
await lireCsv(`${BASE}/list/apikey/${CLE}`, false, (l) => {
  if (!tete) { tete = l.map((x) => x.trim().toLowerCase()); return; }
  const v = (n) => l[tete.indexOf(n)] ?? "";
  flux.push({ mid: v("advertiser id"), nom: v("advertiser name"), statut: v("membership status"), fid: v("feed id"), region: v("primary region"), produits: Number(v("no of products")) || 0 });
});
if (process.argv.includes("--liste")) { for (const f of flux) console.log([f.mid, f.nom, f.region, f.statut, f.fid, f.produits].join(" | ")); process.exit(0); }
const actifs = flux.filter((f) => /^active$/i.test(f.statut) && f.fid && f.produits > 0);
console.log(`[flux awin] ${flux.length} flux listés, ${actifs.length} chez des annonceurs qui nous ont acceptés`);

const eans = new Map((await fs.readFile("eans.txt", "utf8")).split("\n").map((x) => x.trim()).filter(Boolean).map((x) => [cle(x), x]));
const p = {}, lus = {}, debut = Date.now();
for (const f of actifs) {
  let col = null, lignes = 0, gardees = 0;
  const url = `${BASE}/download/apikey/${CLE}/language/any/fid/${f.fid}/columns/${COLONNES}/format/csv/delimiter/%2C/compression/gzip/adultcontent/1/`;
  try {
    await lireCsv(url, true, (l) => {
      if (!col) { const h = l.map((x) => x.trim().toLowerCase()); col = Object.fromEntries(COLONNES.split(",").map((n) => [n, h.indexOf(n.toLowerCase())])); return; }
      lignes++;
      const v = (n) => (col[n] >= 0 ? l[col[n]] ?? "" : "").trim();
      if (v("currency") && v("currency") !== "EUR") return;
      if (/used|second|refurb|occasion|reconditionn/i.test(v("condition"))) return;
      const code = [v("ean"), v("product_GTIN"), v("upc")].map(cle).find((e) => eans.has(e)); if (!code) return;
      const prix = Number(v("search_price").replace(",", ".")); if (!(prix > 0)) return;
      const stock = /^(1|yes|true|y|in ?stock)$/i.test(v("in_stock")) || /in ?stock|available|disponible|leverbaar/i.test(v("stock_status")) ? 1 : 0;
      const g = eans.get(code), mid = v("merchant_id") || f.mid, ancien = p[g]?.[mid];
      // Plusieurs lignes pour le même code-barres : en stock d'abord, puis la moins chère.
      if (!ancien || (stock > ancien[1]) || (stock === ancien[1] && prix < ancien[0])) { (p[g] ||= {})[mid] = [prix, stock, v("merchant_deep_link")]; if (!ancien) gardees++; }
    });
    lus[f.fid] = { mid: f.mid, nom: f.nom, lignes, gardees };
    console.log(`[flux awin] ${f.nom} (${f.fid}) : ${lignes} produits, ${gardees} suivis`);
  } catch (e) { lus[f.fid] = null; console.log(`[flux awin] ${f.nom} (${f.fid}) : ${e.message}`); }
}
await fs.writeFile("awin-flux.json", JSON.stringify({ genere: new Date().toISOString(), flux: lus, p }));
console.log(`[flux awin] ${Object.keys(p).length}/${eans.size} codes-barres suivis trouvés, ${Math.round((Date.now() - debut) / 1000)} s`);
