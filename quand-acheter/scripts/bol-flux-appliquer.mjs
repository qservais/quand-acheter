// Prix des flux marchands lus chaque nuit par notre serveur OVH et déposés dans la branche donnees-bol :
// flux bol (scripts/bol-flux.mjs, bol-flux.json) et flux Awin (scripts/awin-flux.mjs, awin-flux.json).
// node scripts/bol-flux-appliquer.mjs <copie de la branche>
//  1. Si bol-flux.json a moins de 26 heures : prix du jour des fiches bol, prix bol des fiches des autres marchands
//     (« Où l'acheter ») et courbe des prix de bol lui-même (data/bol.json). bol.mjs et bolhist.mjs sautent ensuite ces produits
//     (bolhist par la liste data/bol-flux-eans.json).
//  2. Si awin-flux.json a moins de 26 heures : prix du jour des fiches des marchands Awin (Coolblue…) et leur prix sur les autres fiches.
//  3. Si catalogue.json a moins de 26 heures (flux belges en français, tous produits) : les fiches du marchand y sont reliées par leur lien
//     (prix du jour, code-barres manquant ajouté) et de nouvelles fiches sont créées, quelques-unes par jour et par rayon (FLUX_NOUVELLES).
//  4. Écrit dans la copie la liste des codes-barres suivis (eans.txt) et la version des lecteurs que le serveur doit lancer.
import fs from "node:fs/promises";
import path from "node:path";
import { noter, slugify } from "./collect.mjs";
import { BORNES, DATA, DIR, code, json, ouvrir, prixFiche, today, vraisemblable } from "./garder.mjs";
import { ecrire, lire } from "./fichiers.mjs";
import { CATEGORIES } from "../config/categories.mjs";
import { SEULS_NL } from "../config/langues.mjs";
import { MERCHANTS, SEULS_FR } from "../config/merchants.mjs";
import { cleEan, codeProduit } from "./codes.mjs";
import { contredit, trier } from "./tri-catalogue.mjs";
import { NOM_FICHE } from "../config/categories-flux.mjs";
import { autreProduit } from "./autre-produit.mjs";
import { CODES_BOL_FAUX } from "../config/rangement.mjs";
import { JOYBUY_FICHES } from "../config/joybuy-fiches.mjs";
const DOSSIER = process.argv[2];
if (!DOSSIER) { console.error("usage : node scripts/bol-flux-appliquer.mjs <copie de la branche donnees-bol>"); process.exit(1); }
// Un point par jour : le dernier prix lu remplace celui du même jour.
// Prix du jour déjà noté : remplacé seulement s'il a changé (prix ou stock) et que le flux a été lu après lui (flux relu toutes les deux heures).
// Prix en doute (écart de plus de 40 %, noter dans collect.mjs) noté depuis ce relevé du flux : seul un flux relu peut le confirmer. Sans cela le même
// relevé réécrivait l'heure de la fiche à chaque passage (une publication complète pour rien), puis confirmait seul son propre prix deux heures après.
const aJour = (r, prix, stock, genere) => { const h = r.history.at(-1); return (h?.d === today && ((h.p === prix && h.s === stock) || (r.seenAt ? Date.parse(r.seenAt) : 0) >= Date.parse(genere))) || (r.doubt != null && Date.parse(r.doubtAt ?? 0) >= Date.parse(genere)); };
// Les flux sont lus par le code-barres sans zéros de tête (code, garder.mjs) : le serveur ne garde qu'une écriture par produit.
const parCode = (p) => new Map(Object.entries(p ?? {}).map(([e, x]) => [code(e), x]));
// Prix sans rapport avec celui de la fiche (vraisemblable, garder.mjs) : pas d'offre, celle déjà posée s'en va, et le journal le dit.
const ecartes = [], ecarter = (db, r, m, prix) => { delete db.offers[r.id]?.[m]; ecartes.push(`${r.id} : ${m} ${prix} € contre ${prixFiche(r)} €`); };
const point = (h, prix, n) => h.at(-1)?.[1] === prix ? h : [...h.filter(([d]) => d !== today), [today, prix]].slice(-n);
// Lien belge en français : le flux donne la page néerlandaise.
const be = (u) => u && /^https:\/\/www\.bol\.com\//.test(u) ? u.replace(/^https:\/\/www\.bol\.com\/(nl|be)\/(nl|fr)\//, "https://www.bol.com/be/fr/") : null;
const flux = await json(path.join(DOSSIER, "bol-flux.json"), null), age = flux ? (Date.now() - Date.parse(flux.genere)) / 36e5 : Infinity;
const P = []; for (const f of await fs.readdir(DIR)) { const r = await json(path.join(DIR, f)); if (r?.gtin && !SEULS_NL.has(r.merchant) && !SEULS_FR.has(r.merchant)) P.push(r); } // fiches du site néerlandais seul ou de la France seule : jamais comparées (comme garder.mjs)
if (age < 26) {
  const OF = path.join(DATA, "offers.json"), BJ = path.join(DATA, "bol.json"), db = await lire(OF, { seen: {}, map: {}, offers: {} }), bol = await lire(BJ, {}), lus = parCode(flux.p);
  let fiches = 0, offres = 0, courbes = 0; const faux = [];
  for (const r of P) {
    const x = lus.get(code(r.gtin)); if (!x) continue;
    const [prix, vendeur, url] = x;
    // Code-barres attaché par bol à un autre produit : ni prix, ni offre. Une fiche bol ainsi laissée quitte le site après 10 jours ; à ajouter à CODES_BOL_FAUX.
    if (autreProduit(r, [r.merchant === "bol" ? r.url : db.offers[r.id]?.bol?.u, url])) { if (r.merchant !== "bol") { delete db.offers[r.id]?.bol; delete bol[r.id]; } if (!CODES_BOL_FAUX.includes(r.gtin)) faux.push(r.id); continue; }
    if (r.merchant === "bol") {
      if (aJour(r, prix, 1, flux.genere)) continue;
      if (noter(r, { price: prix, inStock: true })) fiches++;
      await fs.writeFile(path.join(DIR, `${r.id}.json`), JSON.stringify(r)); continue;
    }
    if (!vraisemblable(prix, prixFiche(r))) { ecarter(db, r, "bol", prix); continue; }
    const o = db.offers[r.id]?.bol, u = o?.u ?? be(url);
    if (u) { const h = o?.h ?? []; (db.offers[r.id] ||= {}).bol = { u, p: prix, s: 1, d: today, h: point(h, prix, 120) }; offres++; }
    // Courbe : seulement le prix de bol lui-même, pas celui d'un vendeur partenaire (comme bolhist.mjs).
    if (vendeur === "B") { const c = (bol[r.id] ||= { h: [] }); c.v = today; c.h = point(c.h, prix, 200); courbes++; }
  }
  await ecrire(OF, JSON.stringify(db)); await ecrire(BJ, JSON.stringify(bol));
  // Codes-barres trouvés dans le flux, pour bolhist.mjs (il saute ces produits) : écrits une fois par jour, au premier passage.
  // bolhist passe une fois par jour, et une liste changée seule ne doit pas relancer de publication (flux-journee.yml).
  const FE = path.join(DATA, "bol-flux-eans.json");
  if ((await json(FE, null))?.d !== today) await fs.writeFile(FE, JSON.stringify({ genere: flux.genere, d: today, e: Object.keys(flux.p).sort() }).replace(/","/g, '",\n"') + "\n");
  console.log(`[flux bol] relevé de ${flux.genere} : ${fiches} fiches bol, ${offres} prix bol sur d'autres fiches, ${courbes} courbes`);
  if (faux.length) console.log(`::warning::[flux bol] ${faux.length} codes-barres attachés par bol à un autre produit (config/rangement.mjs, CODES_BOL_FAUX) : ${faux.slice(0, 20).join(" ")}`);
} else console.log(flux ? `::warning::[flux bol] relevé trop ancien (${flux.genere}), ignoré` : "::warning::[flux bol] pas de relevé du serveur");
// Catalogue des flux belges (étape 3) ; ses noms servent dès l'étape 2 à ne pas comparer deux versions sous un même code-barres.
const cat = await json(path.join(DOSSIER, "catalogue.json"), null), ageC = cat ? (Date.now() - Date.parse(cat.genere)) / 36e5 : Infinity;
const nomFlux = new Map(Object.entries(cat?.c ?? {}).map(([mid, l]) => [mid, new Map(l.map((x) => [code(codeProduit(x[0])), x[1]]))]));
// Flux Awin : un annonceur par marchand du site (champ awin de config/merchants.mjs).
const awin = await json(path.join(DOSSIER, "awin-flux.json"), null), ageA = awin ? (Date.now() - Date.parse(awin.genere)) / 36e5 : Infinity;
const PLAFOND = Object.fromEntries(MERCHANTS.filter((m) => m.plafond).map((m) => [m.id, m.plafond]));
const PAR_MID = Object.fromEntries(MERCHANTS.filter((m) => m.awin && !m.disabled).map((m) => [m.awin, m.id]));
// Un relevé sans v ≥ 2 a été lu avant que les flux d'occasion soient écartés : il peut mêler prix reconditionnés et neufs.
if (ageA < 26 && awin.v >= 2) {
  const OF = path.join(DATA, "offers.json"), db = await lire(OF, { seen: {}, map: {}, offers: {} }), lus = parCode(awin.p);
  const NLF = path.join(DATA, "nl.json"), nl = await lire(NLF, { rayons: {}, p: {} }); let pagesNl = 0;
  let fiches = 0, offres = 0, versions = 0;
  for (const r of P) {
    for (const [mid, [prix, stock, url, urlNl]] of Object.entries(lus.get(code(r.gtin)) ?? {})) {
      const m = PAR_MID[mid]; if (!m) continue;
      if (r.merchant === m) {
        // Fiche Vanden Borre sans page néerlandaise connue : celle du flux (le nom et l'adresse publiée de la fiche ne changent pas), pour urlDe (config/langues.mjs).
        const c = m === "vandenborre" && !nl.p?.[r.id]?.[1] && /^https:\/\/www\.vandenborre\.be\/((?!fr\/)[^?#]+)/.exec(urlNl ?? "")?.[1];
        if (c) { (nl.p ??= {})[r.id] = [nl.p[r.id]?.[0] ?? null, c]; pagesNl++; }
        if (aJour(r, prix, stock ? 1 : 0, awin.genere)) continue;
        if (noter(r, { price: prix, inStock: !!stock })) fiches++;
        await fs.writeFile(path.join(DIR, `${r.id}.json`), JSON.stringify(r)); continue;
      }
      // Même code-barres, mais le nom du marchand dit un autre stockage ou une autre diagonale : un des deux se trompe, rien n'est comparé.
      if (contredit(r.name ?? "", nomFlux.get(mid)?.get(code(r.gtin)) ?? "")) { delete db.offers[r.id]?.[m]; versions++; continue; }
      if (!vraisemblable(prix, prixFiche(r)) || prix > prixFiche(r) * (PLAFOND[m] ?? Infinity)) { ecarter(db, r, m, prix); continue; }
      const o = db.offers[r.id]?.[m], u = url || o?.u; if (!u) continue;
      const n = urlNl || (o?.u === u ? o.n : undefined); // page néerlandaise du même produit, pour wanneerkopen.com (offreNl, config/langues.mjs)
      (db.offers[r.id] ||= {})[m] = { u, ...(n ? { n } : {}), p: prix, s: stock ? 1 : 0, d: today, h: point(o?.h ?? [], prix, 120) }; offres++;
    }
  }
  await ecrire(OF, JSON.stringify(db));
  if (pagesNl) await ecrire(NLF, JSON.stringify({ rayons: nl.rayons ?? {}, p: Object.fromEntries(Object.entries(nl.p).sort(([a], [b]) => a.localeCompare(b))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
  console.log(`[flux awin] relevé de ${awin.genere} : ${fiches} fiches, ${offres} prix sur d'autres fiches, ${pagesNl} pages néerlandaises ajoutées${versions ? `, ${versions} écartés (autre version)` : ""}`);
} else console.log(awin ? `::warning::[flux awin] relevé ${ageA < 26 ? "lu avant le tri des flux d'occasion" : "trop ancien"} (${awin.genere}), ignoré` : "::warning::[flux awin] pas de relevé du serveur");
if (ecartes.length) console.log(`[flux] ${ecartes.length} prix écartés, hors de ${BORNES[0]} à ${BORNES[1]} fois le prix de la fiche (les 10 premiers) :\n  ${ecartes.slice(0, 10).join("\n  ")}`);
// Quelle ligne du catalogue devient une fiche, et dans quel rayon : scripts/tri-catalogue.mjs (même règle que l'audit).
// Plafond de fiches d'un marchand dans un rayon, compté sur ses fiches encore relevées (src/lib/data.ts : 10 jours). Jusqu'au 1/01/2027 il était de deux
// fois le rayon, fiches mortes comprises : 1 096 produits Coolblue en stock, dont 439 portables, n'avaient plus de place. Le budget du jour (FLUX_NOUVELLES) étale les arrivées.
const PLAFOND_RAYON = 5, VIVE = (r) => Date.now() - Date.parse(r.lastSeen ?? 0) <= 10 * 864e5;
// Catalogue des flux belges. Une fiche créée ici n'entre pas dans tracked.json : seul le flux la relève (toutes les deux heures).
// Elle reçoit tout de suite son nom néerlandais (flux en néerlandais) : son adresse sur wanneerkopen.com ne changera plus.
// Les fiches existantes gardent le leur, pour ne pas déplacer des pages déjà publiées.
if (ageC < 26) {
  const { P: TOUT, garder, fermer, n } = await ouvrir([]);
  const NB = Number(process.env.FLUX_NOUVELLES ?? 400), MAX = Object.fromEntries(CATEGORIES.map((c) => [c.slug, PLAFOND_RAYON * (c.max ?? 40)]));
  const pris = new Map([...TOUT.values()].filter((r) => r.gtin && !SEULS_FR.has(r.merchant)).map((r) => [code(r.gtin), r.id])), parRayon = {}, rejet = new Set(await lire(path.join(DATA, "rejected.json"), []));
  for (const r of TOUT.values()) if (VIVE(r)) parRayon[`${r.merchant}/${r.category}`] = (parRayon[`${r.merchant}/${r.category}`] ?? 0) + 1;
  const NLF = path.join(DATA, "nl.json"), nl = await lire(NLF, { rayons: {}, p: {} }), crees = {};
  // Plafond par jour (l'étape repasse dans la journée, flux-journee.yml) : les fiches de ces marchands nées aujourd'hui comptent déjà.
  const marchands = new Set(Object.values(PAR_MID)), deja = [...TOUT.values()].filter((r) => r.firstSeen === today && marchands.has(r.merchant) && !MERCHANTS.find((x) => x.id === r.merchant)?.creerDans).length;
  // Produits sans fiche qui ont baissé d'au moins 5 % depuis la veille des soldes (data/avant-soldes.json, scripts/prix-avant-soldes.mjs) : leurs fiches
  // d'abord, hors du plafond du jour (FLUX_SOLDES en plus), avec ce prix comme premier relevé. Sans effet plus de 31 jours après cette veille.
  const veille = await lire(path.join(DATA, "avant-soldes.json"), { d: "", p: {} }), enSoldes = today > veille.d && Date.parse(today) - Date.parse(veille.d || 0) <= 31 * 864e5, PLUS = Number(process.env.FLUX_SOLDES ?? 600);
  const avant = (id, p) => enSoldes && veille.p[id] > 0 && p <= veille.p[id] * 0.95 ? { d: veille.d, p: veille.p[id] } : null;
  let relies = 0, codes = 0, prix = 0, total = 0, communs = 0, marques = 0, doublons = 0;
  // Un marchand qui n'ouvre que quelques rayons (creerDans : DreamLand, LG, Acer) passe d'abord, avec son propre plafond du jour (FLUX_RARES par marchand) :
  // il ne prend pas la place de Vanden Borre et Coolblue, qui remplissent le leur pendant des jours, et n'attend pas derrière eux.
  const RARES = Number(process.env.FLUX_RARES ?? 150), idsRares = new Set(MERCHANTS.filter((x) => x.creerDans).map((x) => x.id));
  const nomNl = (m, nom) => nom && NOM_FICHE[m.id] ? NOM_FICHE[m.id](nom, true) : nom ?? null;
  const rare = (mid) => MERCHANTS.find((x) => x.id === PAR_MID[mid])?.creerDans ? 0 : 1;
  for (const [mid, lignes] of Object.entries(cat.c).sort(([a], [b]) => rare(a) - rare(b))) {
    const m = MERCHANTS.find((x) => x.id === PAR_MID[mid]); if (!m || m.requestOnly || m.sansCreation && !m.creerDans || !m.productUrl) continue;
    const attente = {};
    for (const ligne of lignes) {
      const [brut, nom, marque, p, url, image, , stock] = ligne, t = trier(m, ligne, { fiches: TOUT, pris, rejet });
      if (t.etat === "fiche") {
        const rec = TOUT.get(t.id); relies++; let ecrire = false;
        // Code-barres déjà porté par une autre fiche : le même produit a deux fiches. Le code est noté quand même, et scripts/vandenborre-doublons.mjs
        // (relevé du matin) les réunit. Jusqu'au 1/01/2027 il était ignoré en silence : 103 produits Coolblue affichés deux fois, sans comparer leurs prix.
        const ean = t.ean; if (rec.gtin && ean && !(cleEan(rec.gtin) && codeProduit(rec.gtin) === rec.gtin)) { rec.gtin = null; ecrire = true; } // code du carton ou code collé, noté avant le 1/01/2027
        if (!rec.gtin && ean) { if (pris.has(code(ean))) doublons++; else pris.set(code(ean), t.id); rec.gtin = ean; codes++; ecrire = true; }
        // Fiche sans photo (reprise le 15 décembre 2026 d'un magasin retiré) : la photo du flux du marchand.
        if (!rec.image && image) { rec.image = image.replace(/\/max\/\d+x\d+\//, "/500x500/"); ecrire = true; }
        // Marque du flux pour une fiche qui n'en a pas (lue jusqu'ici puis jetée).
        if (!rec.brand && marque) { rec.brand = marque; marques++; ecrire = true; }
        if (!aJour(rec, p, stock ? 1 : 0, cat.genere)) { if (noter(rec, { price: p, inStock: !!stock })) prix++; ecrire = true; }
        if (ecrire) await fs.writeFile(path.join(DIR, `${t.id}.json`), JSON.stringify(rec));
        continue;
      }
      if (t.etat !== "candidat") continue;
      (attente[t.rayon] ||= []).push({ id: t.id, name: t.nom, brand: marque || (m.id === "acer" ? "Acer" : null), image: image.replace(/\/max\/\d+x\d+\//, "/500x500/"), gtin: t.g13 ?? t.ean, url, price: p, inStock: true, nl: nomNl(m, cat.nl?.[brut]), avant: avant(t.id, p), ...(t.g13 ? { slug: `${slugify(t.nom)}-${t.g13.slice(-7)}` } : {}) });
    }
    // Un produit par rayon à tour de rôle : les créations du jour ne vont pas toutes au même rayon.
    for (const l of Object.values(attente)) l.sort((a, b) => Number(!!b.avant) - Number(!!a.avant));
    // Ce qui est déjà créé aujourd'hui, et le plafond : ceux du marchand s'il est rare, sinon ceux, communs, des autres.
    const estRare = idsRares.has(m.id), limite = estRare ? RARES : NB; // un marchand rare a peu de rayons : plafond par rayon cinq fois plus haut (950 sets LEGO en stock chez DreamLand)
    let faites = estRare ? [...TOUT.values()].filter((r) => r.firstSeen === today && r.merchant === m.id).length : deja + communs;
    for (let tour = true; tour && faites < limite + PLUS;) {
      tour = false;
      for (const [k, l] of Object.entries(attente)) {
        const cle = `${m.id}/${k}`; if (faites >= (l[0]?.avant ? limite + PLUS : limite)) continue; if (!l.length || (parRayon[cle] ?? 0) >= (MAX[k] ?? 80) * (estRare ? 5 : 1)) continue;
        const x = l.shift(), avant = n.neufs; tour = true;
        await garder(x, m.id, k); if (n.neufs === avant) continue;
        total++; faites++; if (!estRare) communs++; parRayon[cle] = (parRayon[cle] ?? 0) + 1; crees[k] = (crees[k] ?? 0) + 1; if (x.gtin) pris.set(code(x.gtin), x.id);
        if (x.nl && x.nl !== x.name) nl.p[x.id] ??= [x.nl, ""];
      }
    }
  }
  await fermer();
  if (total) await ecrire(NLF, JSON.stringify({ rayons: nl.rayons ?? {}, p: Object.fromEntries(Object.entries(nl.p ?? {}).sort(([a], [b]) => a.localeCompare(b))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
  console.log(`[catalogue] relevé de ${cat.genere} : ${relies} fiches reliées par leur lien, ${prix} prix, ${codes} codes-barres ajoutés${doublons ? ` dont ${doublons} déjà portés par une autre fiche (à réunir)` : ""}, ${marques} marques ajoutées, ${total} nouvelles fiches${total ? ` (${Object.entries(crees).map(([k, v]) => `${k} ${v}`).join(", ")})` : ""}`);
} else console.log(cat ? `[catalogue] relevé trop ancien (${cat.genere}), ignoré` : "[catalogue] pas encore de catalogue du serveur");
// 4 bis. Fiches Apple de Joybuy (config/joybuy-fiches.mjs) : créées une fois, quand le flux donne prix, stock et photo ; ensuite relevées à l'étape 2.
// Un code-barres pris entre-temps par la fiche d'un autre magasin : Joybuy y est une offre, pas de seconde fiche.
if (ageA < 26 && awin.v >= 2) {
  const joybuy = MERCHANTS.find((x) => x.id === "joybuy" && !x.disabled), { P: TOUT, garder, fermer, n, trouver } = await ouvrir([]);
  const manquants = joybuy ? JOYBUY_FICHES.filter(([, ean]) => !trouver("joybuy", ean) && !TOUT.has(`joybuy-${ean}`)) : [];
  if (manquants.length) {
    const lus = parCode(awin.p), infos = parCode(await json(path.join(DOSSIER, "awin-infos.json"), {})), NLF = path.join(DATA, "nl.json"), nl = await lire(NLF, { rayons: {}, p: {} });
    for (const [rayon, ean, nom, nomNl] of manquants) {
      const [prix, stock, url] = lus.get(code(ean))?.[joybuy.awin] ?? [], image = infos.get(code(ean))?.o?.[joybuy.awin]?.i?.[0], id = `joybuy-${ean}`;
      if (!(prix > 0) || !stock || !image || !joybuy.productUrl.test(url ?? "")) continue;
      await garder({ id, slug: `${slugify(nom)}-${ean.slice(-7)}`, name: nom, brand: "Apple", image, gtin: ean, url, price: prix, inStock: true }, "joybuy", rayon);
      if (TOUT.has(id)) { (nl.p ??= {})[id] ??= [nomNl, ""]; P.push(TOUT.get(id)); }
    }
    await fermer();
    if (n.neufs) await ecrire(NLF, JSON.stringify({ rayons: nl.rayons ?? {}, p: Object.fromEntries(Object.entries(nl.p).sort(([a], [b]) => a.localeCompare(b))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
  }
  console.log(`[joybuy] ${n.neufs} fiches Apple créées, ${manquants.length - n.neufs} en attente du flux`);
}
// 5. Descriptions des marchands Awin (awin-desc.json) : champ « a » de data/specs/NN.json, montré quand bol n'a pas de description.
//    Puis (6) le reste de la fiche produit des flux (awin-infos.json).
{
  const desc = await json(path.join(DOSSIER, "awin-desc.json"), null), paquets = new Map(); let n = 0;
  const treize = (e0) => { const e = String(e0).replace(/\D/g, "").padStart(13, "0"); return /^\d{13}$/.test(e) && !/^0+$/.test(e) ? e : null; };
  const paquet = async (e) => { const k = e.slice(-2); if (!paquets.has(k)) paquets.set(k, await lire(path.join(DATA, "specs", `${k}.json`), {})); return paquets.get(k); };
  for (const [e0, d] of Object.entries(desc ?? {})) {
    const e = treize(e0); if (!e || typeof d !== "string") continue;
    const db = await paquet(e); if (db[e]?.a === d) continue; db[e] = { ...db[e], a: d }; n++;
  }
  // 6. Fiche produit des flux (awin-infos.json, scripts/awin-flux.mjs) : champ « w » de data/specs/NN.json (marque, couleur, dimensions,
  //    caractéristiques, modèle, note, et par magasin du site délai et frais de livraison), montré sur la fiche (src/lib/specs.ts).
  //    Photos supplémentaires d'un magasin : galerie de sa propre fiche (data/photos.json), si elle n'en a pas déjà une.
  const infos = await json(path.join(DOSSIER, "awin-infos.json"), null), PF = path.join(DATA, "photos.json"), galeries = infos ? await lire(PF, {}) : {};
  const parCode = new Map(); for (const r of P) { const e = treize(r.gtin); if (e) (parCode.get(e) ?? parCode.set(e, []).get(e)).push(r); }
  let w = 0, g = 0;
  for (const [e0, x] of Object.entries(infos ?? {})) {
    const e = treize(e0); if (!e || !x || typeof x !== "object") continue;
    // Délai et frais : seulement pour un magasin qui a une fiche de ce code-barres (montrés sur sa fiche).
    const o = {}; for (const [mid, y] of Object.entries(x.o ?? {})) { const m = PAR_MID[mid]; if (!m || !(parCode.get(e) ?? []).some((r) => r.merchant === m)) continue;
      if (y.l || y.f) o[m] = { ...(y.l ? { l: y.l } : {}), ...(y.f ? { f: y.f } : {}) };
      const i = (y.i ?? []).filter((u) => typeof u === "string" && /^https:\/\//.test(u));
      for (const r of parCode.get(e) ?? []) if (r.merchant === m && r.image && !Array.isArray(galeries[r.id])) { const l = [...new Set([r.image, ...i])]; if (l.length > 1) { galeries[r.id] = l.slice(0, 8); g++; } } }
    const v = Object.fromEntries(Object.entries({ m: x.m, c: x.c, co: x.co, dim: x.dim, s: x.s, mo: x.mo, mpn: x.mpn, n: x.n, r: x.r }).filter(([, y]) => typeof y === "string" && y));
    if (Object.keys(o).length) v.o = o; if (!Object.keys(v).length) continue;
    const db = await paquet(e); if (JSON.stringify(db[e]?.w) === JSON.stringify(v)) continue; db[e] = { ...db[e], w: v }; w++; n++;
  }
  if (g) await ecrire(PF, JSON.stringify(Object.fromEntries(Object.entries(galeries).sort(([a], [b]) => a.localeCompare(b)))) + "\n");
  console.log(infos ? `[fiches des flux] ${w} fiches produit des magasins ajoutées ou changées, ${g} galeries de photos` : "[fiches des flux] pas encore d'awin-infos.json du serveur");
  if (n) { await fs.mkdir(path.join(DATA, "specs"), { recursive: true });
    for (const [k, db] of paquets) await fs.writeFile(path.join(DATA, "specs", `${k}.json`), `{\n${Object.entries(db).sort(([a], [b]) => a.localeCompare(b)).map(([e, x]) => `${JSON.stringify(e)}:${JSON.stringify(x)}`).join(",\n")}\n}\n`); }
  console.log(desc ? `[descriptions] ${n} descriptions Awin ajoutées ou changées` : "[descriptions] pas encore de descriptions du serveur");
}
// Heure de lecture des flux appliqués (mesure de l'âge des prix en ligne ; un changement de meta.json seul ne republie pas).
const MF = path.join(DATA, "meta.json"), meta = await lire(MF, {});
meta.flux = { ...meta.flux, ...(age < 26 ? { bol: flux.genere } : {}), ...(ageA < 26 && awin.v >= 2 ? { awin: awin.genere } : {}) };
await fs.writeFile(MF, JSON.stringify(meta, null, 1));
await fs.writeFile(path.join(DOSSIER, "eans.txt"), [...new Set([...P.map((r) => r.gtin), ...JOYBUY_FICHES.map(([, ean]) => ean)])].sort().join("\n") + "\n");
for (const f of ["bol-flux.mjs", "awin-flux.mjs"]) await fs.copyFile(path.join(path.dirname(new URL(import.meta.url).pathname), f), path.join(DOSSIER, f));
