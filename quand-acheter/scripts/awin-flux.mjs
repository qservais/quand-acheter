// Flux produits Awin : lu chaque nuit sur notre serveur OVH, juste après le flux bol (serveur/LISEZMOI.md).
// Télécharge le flux de chaque annonceur Awin qui nous a acceptés, garde les codes-barres suivis par le site (eans.txt)
// et écrit awin-flux.json : { genere, flux: {fid: {mid, nom, lignes, gardees} | null}, p: { ean: { mid: [prix, en stock 1|0, url du marchand, url néerlandaise si connue] } } }.
// Écrit aussi catalogue.json : tous les produits neufs des flux belges en français, suivis ou non (scripts/bol-flux-appliquer.mjs y relie les fiches
// par leur lien, leur ajoute le code-barres et en crée de nouvelles), { genere, c: { mid: [[ean, nom, marque, prix, url, image, rayon, stock 1|0]] },
// nl: { ean: nom du même produit dans le flux belge en néerlandais } }.
// Clé : AWIN_FEED_KEY (fichier .env du serveur ; Awin > Outils > Create-a-Feed, texte après apikey/ dans un lien de téléchargement),
// passée à curl par son entrée, jamais en argument. Ce n'est pas la clé de l'API éditeur.
// node awin-flux.mjs          → eans.txt → awin-flux.json (dossier courant)
// node awin-flux.mjs --liste  → flux disponibles (annonceur, format, statut, nombre de produits)
// node awin-flux.mjs --colonnes → en-têtes du premier flux actif
// Awin limite les téléchargements (5 à la fois, 5 fois le même flux par heure) et demande de ne retélécharger un flux que s'il a changé
// (colonne « Last Imported » de la liste) : avec AWIN_CACHE (dossier), le dernier fichier de chaque flux est gardé et relu tant qu'Awin ne l'a pas renouvelé.
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { PassThrough } from "node:stream";
const CLE = process.env.AWIN_FEED_KEY, EDITEUR = process.env.AWIN_PUBLISHER || "3171293";
if (!CLE) { console.log("[flux awin] AWIN_FEED_KEY absente (fichier .env) : rien à lire."); process.exit(0); }
// Liste des flux (help.awin.com, « Product Feed List Download ») ; l'ancienne adresse sert de secours.
const LISTES = [`https://ui.awin.com/productdata-darwin-download/publisher/${EDITEUR}/${CLE}/1/feedList`, `https://productdata.awin.com/datafeed/list/apikey/${CLE}`];
// Colonnes du lien de secours (flux sans lien dans la liste) : prix et stock, plus la fiche produit (marque, photos, rayon, description, délai et frais
// de livraison, couleur, dimensions, caractéristiques, modèle, note) reprise par awin-infos.json.
const COLONNES = "aw_product_id,merchant_id,merchant_name,product_name,merchant_deep_link,aw_deep_link,search_price,currency,in_stock,stock_status,ean,product_GTIN,upc,condition,brand_name,merchant_image_url,aw_image_url,large_image,alternate_image,merchant_category,description,delivery_time,delivery_cost,colour,dimensions,specifications,product_model,mpn,average_rating,reviews";
const cle = (e) => String(e).replace(/\D/g, "").replace(/^0+/, "");
// Code du carton (14 chiffres, Coolblue) ou code LEGO collé à d'autres chiffres : celui du produit. Même règle que codeProduit (scripts/codes.mjs), reprise ici
// parce que le serveur ne reçoit que ce fichier.
const controle = (s) => { let n = 0; for (let i = 0; i < s.length; i++) n += s[s.length - 1 - i] * (i % 2 ? 1 : 3); return String((10 - (n % 10)) % 10); };
const produit = (e) => { const l = e.length > 14 ? e.match(/570201\d{7}/)?.[0] : null; if (l) return l; return /^[1-8]\d{13}$/.test(e) && controle(e.slice(0, 13)) === e[13] ? cle(e.slice(1, 13) + controle(e.slice(1, 13))) : e; };

// L'adresse contient la clé : curl la lit dans sa configuration, sur l'entrée standard.
function curl(url, extra = []) {
  const c = spawn("curl", ["-sS", "--fail", "-L", "--compressed", "--retry", "3", "--connect-timeout", "30", "--max-time", "1800", ...extra, "-K", "-"], { stdio: ["pipe", "pipe", "inherit"] });
  c.stdin.end(`url = "${url.replace(/"/g, '\\"')}"\n`);
  return c;
}
const fin = (c) => new Promise((ok, ko) => c.on("close", (code) => code ? ko(new Error(`curl : code ${code}`)) : ok()));

// Fichier compressé ou non : on regarde les deux premiers octets (1f 8b = gzip).
function decompresser(entree) {
  const sortie = new PassThrough(); let vu = false;
  entree.once("data", (b) => {
    vu = true; entree.pause();
    const z = b[0] === 0x1f && b[1] === 0x8b ? zlib.createGunzip() : new PassThrough();
    z.on("error", (e) => sortie.destroy(e)); z.pipe(sortie); z.write(b); entree.pipe(z); entree.resume();
  });
  entree.on("end", () => { if (!vu) sortie.end(); });
  return sortie;
}

// Lecteur CSV en flux (séparateur deviné sur la première ligne, champs entre guillemets, guillemets doublés, BOM ignoré).
function lecteur(surLigne) {
  let sep = null, champ = "", ligne = [], guil = false, tete = "";
  const pousser = () => { ligne.push(champ); champ = ""; }, finir = () => { pousser(); surLigne(ligne); ligne = []; };
  const lire = (t) => {
    if (sep === null) { tete += t; const n = tete.indexOf("\n"); if (n < 0) return; tete = tete.replace(/^\uFEFF/, ""); const l = tete.slice(0, tete.indexOf("\n")); sep = [",", "|", "\t", ";"].map((s) => [s, l.split(s).length]).sort((a, b) => b[1] - a[1])[0][0]; t = tete; tete = ""; }
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (guil) { if (ch === '"') { if (t[i + 1] === '"') { champ += '"'; i++; } else guil = false; } else champ += ch; continue; }
      if (ch === '"' && champ === "") guil = true;
      else if (ch === sep) pousser();
      else if (ch === "\n") finir();
      else if (ch !== "\r") champ += ch;
    }
  };
  lire.fin = () => { if (tete) { const t = tete; tete = ""; sep ??= ","; lire(t); } if (champ || ligne.length) finir(); };
  return lire;
}
// url : lu en direct ; { fichier } : copie gardée (AWIN_CACHE).
async function lireCsv(url, surLigne) {
  const c = typeof url === "string" ? curl(url) : null, lire = lecteur(surLigne), source = decompresser(c ? c.stdout : createReadStream(url.fichier));
  source.setEncoding("utf8");
  source.on("data", (t) => { try { lire(t); } catch (e) { c?.kill(); source.destroy(e); } });
  await Promise.all([c ? fin(c) : null, new Promise((ok, ko) => { source.on("end", () => { try { lire.fin(); ok(); } catch (e) { ko(e); } }); source.on("error", ko); })]);
}

// Liste des flux : une ligne par flux, avec l'annonceur, son format (Awin « Legacy » ou Google « Enhanced ») et notre statut chez lui.
let flux = [];
for (const liste of LISTES) {
  let tete = null; flux = [];
  try {
    await lireCsv(liste, (l) => {
      if (!tete) { tete = l.map((x) => x.trim().toLowerCase()); return; }
      const v = (n) => (l[tete.indexOf(n)] ?? "").trim();
      flux.push({ mid: v("advertiser id"), nom: v("advertiser name"), titre: v("feed name"), langue: v("language").toLowerCase(), statut: v("membership status"), format: v("datafeed format"), fid: v("feed id"), maj: v("last imported"), region: v("primary region"), produits: Number(v("no of products")) || 0, url: v("url") });
    });
    if (tete?.includes("feed id")) break;
    console.log(`[flux awin] liste illisible (${(tete ?? []).slice(0, 4).join(", ")}…), essai suivant`);
  } catch (e) { console.log(`[flux awin] liste : ${e.message}, essai suivant`); }
}
if (process.argv.includes("--liste")) { for (const f of flux) console.log([f.mid, f.nom, f.titre, f.langue, f.region, f.format, f.statut, f.fid, f.produits].join(" | ")); process.exit(0); }
// Flux d'occasion écartés (Coolblue publie aussi « Refurbished » et « Deuxième chance ») : leur prix passerait pour le prix neuf.
const OCCASION = /refurb|reconditionn|occasion|seconde? ?(main|chance)|deuxi[eè]me ?chance|tweede ?(kans|hands)|second ?(hand|chance)|outlet|used|gebruikt/i;
// Sans le nom des flux, impossible de les trier : rien n'est écrit plutôt qu'un relevé qui mêlerait occasion et neuf.
if (!process.argv.includes("--liste") && flux.length && flux.every((f) => !f.titre)) { console.log("[flux awin] colonne « Feed Name » absente de la liste : flux d'occasion impossibles à écarter, rien n'est écrit"); process.exit(1); }
const ecartes = flux.filter((f) => OCCASION.test(f.titre));
// Les flux en français d'abord : à prix égal, le lien gardé pour un produit est celui de la page en français.
const actifs = flux.filter((f) => /^(active|joined)$/i.test(f.statut) && f.fid && f.produits > 0 && !OCCASION.test(f.titre) && !/\*OLD\*/i.test(f.titre)).sort((a, b) => Number(b.langue.startsWith("fr")) - Number(a.langue.startsWith("fr")));
for (const f of ecartes) console.log(`[flux awin] écarté (occasion) : ${f.nom}, ${f.titre} (${f.fid})`);
console.log(`[flux awin] ${flux.length} flux listés, ${actifs.length} chez des annonceurs qui nous ont acceptés`);

// Lien de téléchargement d'un flux : celui de la liste ; sinon l'ancien modèle, avec nos colonnes.
const lien = (f) => f.url || `https://productdata.awin.com/datafeed/download/apikey/${CLE}/language/any/fid/${f.fid}/columns/${COLONNES}/format/csv/delimiter/%2C/compression/gzip/adultcontent/1/`;
// Noms de colonnes des deux formats : Awin (ean, search_price, merchant_deep_link…) et Google (gtin, price « 12.95 EUR », link, availability).
const NOMS = {
  codes: ["ean", "product_gtin", "gtin", "upc", "isbn", "mpn_ean", "g:gtin"],
  promo: ["sale_price", "g:sale_price"], dates: ["sale_price_effective_date", "g:sale_price_effective_date"],
  prix: ["search_price", "sale_price", "price", "g:sale_price", "g:price"],
  devise: ["currency"], stock: ["in_stock", "stock_status", "availability", "g:availability"], etat: ["condition", "g:condition"],
  lien: ["merchant_deep_link", "link", "g:link", "aw_deep_link"], mid: ["merchant_id", "advertiser_id"],
  nom: ["product_name", "title", "g:title"], marque: ["brand_name", "brand", "g:brand"],
  image: ["merchant_image_url", "image_link", "g:image_link", "aw_image_url"], rayon: ["merchant_category", "category_name", "product_type", "g:product_type"],
  livraison: ["delivery_time"],
  desc: ["description", "product_short_description", "g:description"],
  // Fiche produit (awin-infos.json) : lues si le flux les a ; un flux créé dans Awin (Create-a-Feed) n'a que les colonnes choisies à sa création.
  photos: ["large_image", "merchant_image_url", "image_link", "g:image_link", "alternate_image", "alternate_image_two", "alternate_image_three", "alternate_image_four", "additional_image_link", "g:additional_image_link"],
  port: ["delivery_cost", "shipping", "g:shipping"], couleur: ["colour", "color", "g:color"], dimensions: ["dimensions"], carac: ["specifications"],
  modele: ["product_model", "model_number"], mpn: ["mpn", "g:mpn"], note: ["average_rating", "rating"], avis: ["reviews", "number_of_reviews"],
};
const CACHE = process.env.AWIN_CACHE; let repris = 0;
async function source(f) {
  if (!CACHE || !f.maj || !/^[\w-]+$/.test(f.fid)) return lien(f);
  const fichier = path.join(CACHE, `${f.fid}.flux`), marque = path.join(CACHE, `${f.fid}.maj`);
  if (await fs.readFile(marque, "utf8").catch(() => null) === f.maj && await fs.stat(fichier).then(() => true, () => false)) { repris++; return { fichier }; }
  await fs.mkdir(CACHE, { recursive: true }); await fs.rm(marque, { force: true });
  await fin(curl(lien(f), ["-o", `${fichier}.part`])); await fs.rename(`${fichier}.part`, fichier); await fs.writeFile(marque, f.maj);
  return { fichier };
}
// Prix promotionnel du format Google (Joybuy) hors de ses dates, « début/fin » : il ne se paie pas encore, ou plus.
const horsDates = (t, d = Date.now()) => { const [a, b] = String(t ?? "").split("/").map((x) => Date.parse(x.trim().replace(/([+-]\d{2})(\d{2})$/, "$1:$2"))); return a > d || b < d; };
// « 949.000 » (LG) vaut 949 €, pas 949 000 : trois chiffres puis trois zéros, ce sont des décimales.
const montant = (t0) => { const t = String(t0).replace(/\b([1-9]\d{2})[.,]000(?![\d.,])/, "$1"), m = String(t).replace(/\s/g, "").match(/(\d+(?:[.,]\d{3})*(?:[.,]\d{1,2})?)/); return m ? Number(m[1].replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", ".")) : NaN; };

if (process.argv.includes("--colonnes")) {
  const f = actifs[0]; if (!f) { console.log("[flux awin] aucun flux actif"); process.exit(0); }
  let fait = false;
  await lireCsv(lien(f), (l) => { if (fait) return; fait = true; console.log(`${f.nom} (${f.fid}, ${f.format || "?"}) :\n${l.join("\n")}`); }).catch(() => {});
  process.exit(0);
}

const eans = new Map((await fs.readFile("eans.txt", "utf8")).split("\n").map((x) => x.trim()).filter(Boolean).map((x) => [cle(x), x]));
// Descriptions des produits suivis (la plus longue, 1 500 caractères au plus) : awin-desc.json, reprise dans data/specs par scripts/bol-flux-appliquer.mjs.
const desc = {}, propre = (t) => t.replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim().slice(0, 1500);
const p = {}, lus = {}, debut = Date.now(), cat = {}, eansCat = new Set(), nl = {};
// Fiche produit des codes-barres suivis, telle que les flux la donnent (awin-infos.json, reprise dans data/specs par scripts/bol-flux-appliquer.mjs) :
// { ean: { m: marque, c: rayon du marchand, co: couleur, dim: dimensions, s: caractéristiques (texte du flux), mo: modèle, mpn, n: note, r: avis,
//   o: { mid: { i: [photos], l: délai de livraison, f: frais de port } } } }. Textes : flux en français (ou sans langue) seulement.
const infos = {}, court = (t, n) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const photo = (u) => /^https:\/\/[^\s"<>]+$/.test(u) ? u : null;
function noterInfos(g, mid, texte, x) {
  const o = (infos[g] ||= {}), m = ((o.o ||= {})[mid] ||= {});
  for (const [k, v, n] of [["m", x.m, 60], ["mo", x.mo, 80], ["mpn", x.mpn, 60], ["n", x.n, 10], ["r", x.r, 10]]) if (!o[k] && court(v, n)) o[k] = court(v, n);
  if (texte) for (const [k, v, n] of [["c", x.c, 200], ["co", x.co, 80], ["dim", x.dim, 120], ["s", x.s, 1500]]) if (!o[k] && court(v, n)) o[k] = court(v, n);
  const i = [...new Set([...(m.i ?? []), ...(x.i ?? []).map(photo).filter(Boolean)])].slice(0, 8); if (i.length) m.i = i;
  if (!m.l && court(x.l, 80)) m.l = court(x.l, 80); if (!m.f && court(x.f, 40)) m.f = court(x.f, 40);
}
// Catalogue : flux belges en français (noms français) ; noms néerlandais : flux belges en néerlandais, lus après.
const belge = (f) => /^be$/i.test(f.region), fr = (f) => f.langue.startsWith("fr"), neer = (f) => /^(dutch|nl)/.test(f.langue);
// Page du produit dans chaque langue, d'après la langue du flux : { ean: { mid: { fr|nl: [stock, prix, url] } } }. Sans elle, le lien gardé était celui du premier flux
// (ou du moins cher) : wanneerkopen.com envoyait ses visiteurs sur des pages françaises, et quandacheter.com parfois sur des pages néerlandaises (1/01/2027).
const pages = {};
for (const f of actifs) {
  let col = null, lignes = 0, gardees = 0;
  try {
    await lireCsv(await source(f), (l) => {
      if (!col) {
        const h = l.map((x) => x.trim().toLowerCase()), un = (n) => n.map((x) => h.indexOf(x)).filter((i) => i >= 0);
        col = Object.fromEntries(Object.entries(NOMS).map(([k, n]) => [k, un(n)]));
        if (!col.codes.length || !col.prix.length) throw new Error(`colonnes code-barres ou prix introuvables parmi ${h.join(", ")}`);
        return;
      }
      lignes++;
      const v = (k) => col[k].map((i) => (l[i] ?? "").trim()).filter(Boolean);
      const codes = [...new Set(v("codes").flatMap((x) => x.split(/[,;|\s]+/)).map(cle).map(produit).filter((e) => e.length >= 8))], code = codes.find((e) => eans.has(e));
      if (!code && !belge(f)) return;
      const devise = v("devise")[0] || (v("prix").join(" ").match(/\b[A-Z]{3}\b/) ?? [])[0];
      if (devise && devise !== "EUR") return;
      if (/used|second|refurb|occasion|reconditionn/i.test(v("etat")[0] ?? "")) return;
      const perimee = horsDates(v("dates")[0]) ? new Set(col.promo) : null;
      const prix = Math.min(...(perimee ? col.prix.filter((i) => !perimee.has(i)).map((i) => (l[i] ?? "").trim()).filter(Boolean) : v("prix")).map(montant).filter((x) => x > 0)); if (!(prix > 0 && prix < Infinity)) return;
      // Format Google : « in stock » ou « in_stock » selon l'annonceur (Joybuy, Simbye).
      // Sans colonne de stock (flux Coolblue), le délai de livraison en tient lieu : « livré demain » oui, « Pre-order » non.
      const st = v("stock").join(" "), liv = v("livraison").join(" ");
      const stock = col.stock.length ? (/^(1|yes|true|y)$|in[ _]?stock|available|disponible|leverbaar|op voorraad/i.test(st) && !/out[ _]?of[ _]?stock|unavailable|niet/i.test(st) ? 1 : 0)
        : liv && !/pre-?order|pr[ée]commande|rupture|indisponible|niet (meer )?leverbaar|uitverkocht|binnenkort/i.test(liv) ? 1 : 0;
      if (belge(f)) {
        const mid = v("mid")[0] || f.mid, nom = v("nom")[0], u = v("lien")[0];
        if (fr(f) && nom && u && !(cat[mid] ||= new Map()).has(u)) { cat[mid].set(u, [codes[0] ?? "", nom, v("marque")[0] ?? "", prix, u, v("image")[0] ?? "", v("rayon")[0] ?? "", stock]); if (codes[0]) eansCat.add(codes[0]); }
        if (neer(f) && nom) for (const e of codes) if (!nl[e] && eansCat.has(e)) nl[e] = nom;
      }
      if (!code) return;
      const g = eans.get(code), mid = v("mid")[0] || f.mid, ancien = p[g]?.[mid];
      if (fr(f) || !f.langue) { const d = propre(v("desc").sort((a, b) => b.length - a.length)[0] ?? ""); if (d.length >= 40 && d.length > (desc[g]?.length ?? 0)) desc[g] = d; }
      noterInfos(g, mid, fr(f) || !f.langue, { m: v("marque")[0], c: v("rayon")[0], co: v("couleur")[0], dim: v("dimensions")[0], s: propre(v("carac")[0] ?? ""), mo: v("modele")[0], mpn: v("mpn")[0],
        n: v("note")[0], r: v("avis")[0], i: v("photos").flatMap((u) => u.split(/[,\s]+/)), l: liv, f: v("port")[0] });
      const lg = fr(f) ? "fr" : neer(f) ? "nl" : null, u = v("lien")[0];
      if (lg && u) { const x = ((pages[g] ||= {})[mid] ||= {}), a = x[lg]; if (!a || stock > a[0] || (stock === a[0] && prix < a[1])) x[lg] = [stock, prix, u]; }
      // Plusieurs lignes pour le même code-barres : en stock d'abord, puis la moins chère.
      if (!ancien || (stock > ancien[1]) || (stock === ancien[1] && prix < ancien[0])) { (p[g] ||= {})[mid] = [prix, stock, v("lien")[0] ?? ""]; if (!ancien) gardees++; }
    });
    lus[f.fid] = { mid: f.mid, nom: f.nom, lignes, gardees };
    console.log(`[flux awin] ${f.nom} (${f.fid}, ${f.format || "?"}) : ${lignes} produits, ${gardees} suivis`);
  } catch (e) { lus[f.fid] = null; console.log(`[flux awin] ${f.nom} (${f.fid}) : ${e.message}`); if (CACHE && !/colonnes/.test(e.message)) await fs.rm(path.join(CACHE, `${f.fid}.maj`), { force: true }); }
}
for (const [g, l] of Object.entries(pages)) for (const [mid, x] of Object.entries(l)) { const o = p[g]?.[mid]; if (!o) continue; if (x.fr) o[2] = x.fr[2]; if (x.nl && x.nl[2] !== o[2]) o[3] = x.nl[2]; }
// Flux produits Daisycon (programmes qui nous ont acceptés) : lien public lié à notre média, sans clé. Rangés dans p sous « d<programme> »
// (champ awin de config/merchants.mjs). flux : [langue, locale_id] ; le premier fait foi (lien, stock), les autres ne servent qu'à confirmer le prix.
// adresse(x) : ce qui est gardé comme lien de l'offre (vide : offre écartée).
// - Lotana : le lien du flux est déjà un lien de suivi Daisycon ; on garde l'adresse du magasin (paramètre dl), en version française,
//   et config/merchants.mjs remet le suivi au clic.
// - LEGO (programme Rakuten revendu par Daisycon) : aucune locale belge dans le flux (nl-nl, fr-fr, de-de, en-ie au 17 décembre 2026). Prix gardé seulement
//   s'il est le même à lego.com/fr-fr et à lego.com/nl-nl (les deux voisins de la boutique belge ; vrai pour 1 613 produits sur 1 613 ce jour-là).
//   Lien : celui du flux (produit Rakuten compris), page fr-be à la place de fr-fr (les adresses lego.com ne changent que par la locale).
const DAISYCON = [
  { programme: 17333, nom: "Lotana", flux: [["nl", 1]], port: true,
    adresse: (x) => { const dl = new URL(x.link).searchParams.get("dl"); return dl ? new URL(decodeURIComponent(dl).replace(/^\//, "").replace(/^nl\//, "fr/"), "https://www.lotana.be/").href : ""; } },
  // Valhalla : même principe que Lotana. Site en néerlandais, allemand et anglais : page néerlandaise gardée. Port du flux : celui des Pays-Bas, pas repris.
  { programme: 16834, nom: "Valhalla", flux: [["nl", 1]], port: false,
    adresse: (x) => { const dl = new URL(x.link).searchParams.get("dl"); return dl ? new URL(dl.replace(/^\//, ""), "https://www.valhallaboardgames.nl/").href : ""; } },
  { programme: 18488, nom: "LEGO", flux: [["fr", 5], ["nl", 1]], port: false,
    adresse: (x) => {
      const u = new URL(x.link), dl = u.searchParams.get("dl") ?? "";
      if (u.origin !== "https://bdt9.net" || !/^link\?id=\w+&offerid=\d+\.\d+&type=15&murl=https%3A%2F%2Fwww\.lego\.com%2Ffr-fr%2Fproduct%2F[\w-]+$/.test(dl)) return "";
      u.searchParams.set("dl", dl.replace("%2Ffr-fr%2F", "%2Ffr-be%2F")); return u.href;
    } },
];
const lireDaisycon = async (programme, [langue, locale]) => {
  const r = await fetch(`https://daisycon.io/datafeed/?media_id=458049&standard_id=1&language_code=${langue}&locale_id=${locale}&type=JSON&program_id=${programme}&html_transform=none&rawdata=false&encoding=utf8&general=false`, { signal: AbortSignal.timeout(600e3) });
  if (!r.ok || r.status === 204) throw new Error(`HTTP ${r.status} (${langue}, locale ${locale})`);
  return ((await r.json()).datafeed?.programs ?? []).flatMap((prog) => prog.products ?? []);
};
const codeDe = (x) => [x.ean, x.gtin].map((e) => cle(e ?? "")).find((e) => e.length >= 8 && eans.has(e));
for (const d of DAISYCON) {
  const mid = `d${d.programme}`; let lignes = 0, gardees = 0, ecarts = 0;
  try {
    // Prix des autres locales, par code-barres suivi.
    const autres = [];
    for (const f of d.flux.slice(1)) { const m = new Map(); for (const { product_info: x } of await lireDaisycon(d.programme, f)) { const c = codeDe(x); if (c) m.set(c, montant(x.price)); } autres.push(m); }
    for (const { product_info: x, update_info: u } of await lireDaisycon(d.programme, d.flux[0])) {
      lignes++;
      if (u?.status && u.status !== "active") continue;
      if (x.condition && x.condition !== "new") continue;
      const code = codeDe(x); if (!code) continue;
      const prix = montant(x.price); if (!(prix > 0)) continue;
      if (autres.some((m) => m.get(code) !== prix)) { ecarts++; continue; }
      const stock = /^(1|true|yes)$/i.test(String(x.in_stock ?? "")) ? 1 : 0;
      let url = ""; try { url = d.adresse(x); } catch {}
      const g = eans.get(code), ancien = p[g]?.[mid];
      if (!ancien || stock > ancien[1] || (stock === ancien[1] && prix < ancien[0])) { (p[g] ||= {})[mid] = [prix, stock, url]; if (!ancien) gardees++; }
      // Fiche produit : marque et photos (textes du flux non repris : flux en néerlandais, ou rayons en anglais pour LEGO).
      // images : [{ size: small | medium | large, location }] (flux du 15 décembre 2026) : la plus grande de chaque photo.
      const l0 = Array.isArray(x.images) ? x.images : [], grandes = l0.filter((y) => y?.size === "large"), im = (grandes.length ? grandes : l0).map((y) => (typeof y === "string" ? y : y?.location ?? y?.url)).filter((y) => typeof y === "string");
      // delivery_time : un nombre seul (« 2 »), sans unité dans le flux : pas repris. price_shipping : frais de port en euros (pas pour LEGO : ceux d'un autre pays).
      noterInfos(g, mid, false, { m: x.brand, c: x.category_path, co: x.color_primary, i: im, l: x.delivery_description, f: d.port && x.price_shipping != null ? String(x.price_shipping) : "" });
    }
    lus[mid] = { mid, nom: d.nom, lignes, gardees };
    console.log(`[flux daisycon] ${d.nom} (${d.programme}) : ${lignes} produits, ${gardees} suivis${d.flux.length > 1 ? `, ${ecarts} écartés (prix différent selon le pays)` : ""}`);
  } catch (e) { lus[mid] = null; console.log(`[flux daisycon] ${d.nom} (${d.programme}) : ${e.message}`); }
}
// v : 2 = flux d'occasion écartés ; le site ignore les relevés plus anciens (scripts/bol-flux-appliquer.mjs).
// Tous les annonceurs de la liste des flux, acceptés ou non : { mid: [nom, statuts, nombre de flux, produits] }. Sert à voir d'ici si un nouvel annonceur
// (LG BE…) publie un flux produits, sans la clé Awin.
const annonceurs = {};
for (const f of flux) { const a = annonceurs[f.mid] ??= [f.nom, "", 0, 0]; if (!a[1].split(",").includes(f.statut)) a[1] = [a[1], f.statut].filter(Boolean).join(","); a[2]++; a[3] += f.produits || 0; }
await fs.writeFile("awin-flux.json", JSON.stringify({ v: 2, genere: new Date().toISOString(), flux: lus, annonceurs, p }));
await fs.writeFile("awin-desc.json", JSON.stringify(desc));
await fs.writeFile("awin-infos.json", JSON.stringify(infos));
await fs.writeFile("catalogue.json", JSON.stringify({ genere: new Date().toISOString(), c: Object.fromEntries(Object.entries(cat).filter(([, l]) => l.size).map(([m, l]) => [m, [...l.values()]])), nl }));
console.log(`[flux awin] catalogue belge : ${Object.entries(cat).filter(([, l]) => l.size).map(([m, l]) => `annonceur ${m} ${l.size} produits`).join(", ") || "vide"}, ${Object.keys(nl).length} noms néerlandais`);
console.log(`[flux awin] ${Object.keys(p).length}/${eans.size} codes-barres suivis trouvés, ${Math.round((Date.now() - debut) / 1000)} s${CACHE ? `, ${repris} flux inchangés relus sans téléchargement` : ""}`);
