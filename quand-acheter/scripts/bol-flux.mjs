// Flux produits bol (programme partenaire) : lu sur notre serveur OVH, seule adresse autorisée par bol (serveur/LISEZMOI.md).
// Télécharge chaque groupe de produits (CSV compressé, FTP sur TLS), garde les codes-barres suivis par le site (eans.txt)
// et écrit bol-flux.json : { genere, groupes: {groupe: [lignes, gardées] | null si échec}, p: { ean: [prix BE, "B" bol | "P" partenaire, url] },
// avant: produits suivis trouvés au passage précédent (lu par la veille, scripts/veille.mjs) }.
// Un produit absent du flux n'est pas livrable chez bol (bol retire ces produits du flux).
// Identifiants : BOL_FEED_USER et BOL_FEED_PASS (fichier .env du serveur), passés à curl par son entrée, jamais en argument.
// node bol-flux.mjs              → eans.txt → bol-flux.json (dossier courant)
// node bol-flux.mjs --colonnes   → en-têtes du premier groupe (vérifier les noms de colonnes)
// node bol-flux.mjs --liste      → fichiers présents sur le serveur FTP de bol
// Le décodage du CSV occupe un cœur entier : plusieurs groupes sont lus à la fois, chacun dans son processus (BOL_PARALLELE, 3 par défaut ; 37 min → une quinzaine).
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import zlib from "node:zlib";
const HOTE = "ftp://apm-feed.unftp.bol.com:21/";
// Livres et cartes cadeaux : aucun rayon du site. digital-reading : les liseuses (rayon liseuses, absentes des autres groupes), avec les livres
// numériques (7,4 millions de lignes, 7 minutes sur un cœur, essai sur le serveur du 11 décembre 2026).
// fashion-footwear (chaussures) : 5,2 millions de lignes, aucun produit suivi, plus lu.
const GROUPES = (process.env.BOL_GROUPES || "baby,computer,daily-care,digital-reading,diy,entertainment,fashion-accessories,garden-lighting,health,home-interior,kitchen-household,mda,mobile,outdoor-mobility,perfumery,pet,sda,sound-vision,sports,supermarket,toys").split(",");
const { BOL_FEED_USER: U, BOL_FEED_PASS: M } = process.env;
if (!U || !M) { console.error("BOL_FEED_USER et BOL_FEED_PASS manquent (fichier .env)."); process.exit(1); }
const cle = (e) => String(e).replace(/\D/g, "").replace(/^0+/, "");

// curl lit son identifiant dans sa configuration, sur l'entrée standard : rien n'apparaît dans la liste des processus.
function curl(chemin, extra = []) {
  const c = spawn("curl", ["-sS", "--fail", "--ssl-reqd", "--disable-epsv", "--retry", "3", "--connect-timeout", "30", "-K", "-", ...extra, HOTE + chemin], { stdio: ["pipe", "pipe", "inherit"] });
  c.stdin.end(`user = "${`${U}:${M}`.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"\n`);
  return c;
}
const fin = (c) => new Promise((ok, ko) => c.on("close", (code) => code ? ko(new Error(`curl : code ${code}`)) : ok()));

// Lecteur CSV en flux : champs entre guillemets (avec séparateurs ou retours à la ligne), guillemets doublés.
function lecteur(surLigne) {
  let sep = null, champ = "", ligne = [], guil = false, tete = "";
  const pousser = () => { ligne.push(champ); champ = ""; }, finir = () => { pousser(); surLigne(ligne); ligne = []; };
  const lire = (t) => {
    if (sep === null) { tete += t; const n = tete.indexOf("\n"); if (n < 0) return; const l = tete.slice(0, n), c = ["|", ";", "\t", ","].map((s) => [s, l.split(s).length]); sep = c.sort((a, b) => b[1] - a[1])[0][0]; t = tete; tete = ""; }
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (guil) { if (ch === '"') { if (t[i + 1] === '"') { champ += '"'; i++; } else guil = false; } else champ += ch; continue; }
      if (ch === '"' && champ === "") guil = true;
      else if (ch === sep) pousser();
      else if (ch === "\n") finir();
      else if (ch !== "\r") champ += ch;
    }
  };
  // Dernière ligne sans retour à la ligne.
  lire.fin = () => { if (champ || ligne.length) finir(); };
  return lire;
}

// Le même code-barres dans deux groupes : l'offre de bol d'abord, sinon la moins chère.
const garder = (p, k, o) => { const a = p[k]; if (a && !((o[1] === "B" && a[1] !== "B") || (o[1] === a[1] && o[0] < a[0]))) return false; p[k] = o; return true; };

async function groupe(g, eans, p, colonnes) {
  const c = curl(`product-feed_${g}-v2.csv.gz`), z = zlib.createGunzip(); c.stdout.pipe(z); z.setEncoding("utf8");
  let col = null, lignes = 0, gardees = 0;
  const lire = lecteur((l) => {
    if (!col) {
      const h = l.map((x) => x.trim()), trouve = (...re) => { for (const r of re) { const i = h.findIndex((x) => r.test(x)); if (i >= 0) return i; } return -1; };
      if (colonnes) { console.log(h.join("\n")); process.exit(0); }
      col = { ean: trouve(/^ean$/i, /(^|\.)ean$/i, /ean/i), prix: trouve(/^offerbe\.sellingprice$/i, /^offerbe\..*sellingprice/i, /^offerbe\.(?!.*(list|strike|old|from|shipping|delivery)).*price/i), vendeur: trouve(/^offerbe\.sellertype$/i, /^offerbe\..*seller/i), url: trouve(/^productpageurlbe$/i, /^url$/i, /productpage/i, /url/i), livrable: trouve(/^offerbe\.isdeliverable$/i), etat: trouve(/^offerbe\.condition$/i) };
      if ([col.ean, col.prix, col.vendeur].some((i) => i < 0)) throw new Error(`${g} : colonnes introuvables ${JSON.stringify(col)} parmi ${h.join(", ")}`);
      return;
    }
    lignes++;
    const e = cle(l[col.ean] ?? ""); if (!eans.has(e)) return;
    const prix = Number(String(l[col.prix] ?? "").replace(/[^\d.,]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
    if (!(prix > 0)) return; // pas vendu en Belgique
    if (col.livrable >= 0 && /^(false|0|no?|nee)$/i.test((l[col.livrable] ?? "").trim())) return; // pas livrable en Belgique
    if (col.etat >= 0 && /second|used|occasion|tweedehands|refurb/i.test(l[col.etat] ?? "")) return; // occasion : pas comparable
    const v = /^b/i.test(l[col.vendeur] ?? "") ? "B" : "P";
    if (garder(p, eans.get(e), [prix, v, ...(l[col.url] ? [l[col.url]] : [])])) gardees++;
  });
  z.on("data", (t) => { try { lire(t); } catch (e) { c.kill(); z.destroy(e); } });
  await Promise.all([fin(c), new Promise((ok, ko) => { z.on("end", () => { try { lire.fin(); ok(); } catch (e) { ko(e); } }); z.on("error", ko); })]);
  return [lignes, gardees];
}

if (process.argv.includes("--liste")) { const c = curl("", ["-l"]); c.stdout.pipe(process.stdout); await fin(c); process.exit(0); }
const colonnes = process.argv.includes("--colonnes");
// Codes-barres suivis, tels qu'écrits par le site (le flux peut les écrire avec ou sans zéros en tête).
const eans = new Map((colonnes ? [] : (await fs.readFile("eans.txt", "utf8")).split("\n")).map((x) => x.trim()).filter(Boolean).map((x) => [cle(x), x]));
// Processus enfant : un seul groupe, résultat sur la sortie standard.
const un = process.argv.indexOf("--un");
if (un > 0) {
  const q = {}; try { const r = await groupe(process.argv[un + 1], eans, q, false); await new Promise((ok) => process.stdout.write(JSON.stringify({ r, p: q }), ok)); process.exit(0); } // sortie vers un tube : attendre la fin de l'écriture
  catch (e) { console.error(e.message); process.exit(1); }
}
const p = {}, groupes = {}, debut = Date.now(), N = colonnes ? 1 : Math.max(1, Number(process.env.BOL_PARALLELE ?? 3) || 1);
const enfant = (g) => new Promise((ok, ko) => {
  const c = spawn(process.execPath, [process.argv[1], "--un", g], { stdio: ["ignore", "pipe", "pipe"] }); let s = "", err = "";
  c.stdout.setEncoding("utf8").on("data", (t) => { s += t; }); c.stderr.setEncoding("utf8").on("data", (t) => { err += t; });
  c.on("close", (code) => { if (code) return ko(new Error(err.trim().split("\n").at(-1) || `code ${code}`)); try { ok(JSON.parse(s)); } catch (e) { ko(e); } });
});
const file = colonnes ? GROUPES.slice(0, 1) : [...GROUPES];
await Promise.all(Array.from({ length: Math.min(N, file.length) }, async () => {
  for (let g; (g = file.shift());) {
    try {
      if (N === 1) groupes[g] = await groupe(g, eans, p, colonnes);
      else { const x = await enfant(g); for (const [k, o] of Object.entries(x.p)) garder(p, k, o); groupes[g] = x.r; }
      console.log(`[flux bol] ${g} : ${groupes[g][0]} produits, ${groupes[g][1]} suivis`);
    } catch (e) { console.log(`[flux bol] ${g} : ${e.message}`); groupes[g] = null; }
  }
}));
const lus = Object.values(groupes).filter(Boolean).length;
if (!lus) { console.error("[flux bol] aucun groupe lu, bol-flux.json inchangé."); process.exit(1); }
// Nombre de produits du passage précédent (fichier encore en place) : la veille signale une chute.
// La référence reste celle d'avant la chute tant que le nombre ne s'est pas rétabli (sinon l'alerte disparaît au passage suivant).
let avant; try { const prev = JSON.parse(await fs.readFile("bol-flux.json", "utf8")), np = Object.keys(prev.p ?? {}).length; avant = (prev.avant > 0 && np < 0.8 * prev.avant ? prev.avant : np) || undefined; } catch { /* premier passage */ }
await fs.writeFile("bol-flux.json", JSON.stringify({ genere: new Date().toISOString(), groupes, p, avant }));
console.log(`[flux bol] ${lus}/${GROUPES.length} groupes, ${Object.keys(p).length}/${eans.size} codes-barres suivis trouvés, ${Math.round((Date.now() - debut) / 1000)} s`);
