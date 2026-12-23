// Vanden Borre, une fiche par produit après son retour du 21/12/2026 (#464). Relançable : ne change rien quand il n'y a plus rien à faire.
//  1. Fiches nées du flux Awin avec l'adresse dans l'id (« vandenborre-https-www-vandenborre-be-fr-… ») : renommées vandenborre-<ean13>,
//     slug <nom>-<7 derniers chiffres> (comme scripts/listes.mjs), l'ancienne adresse redirige (worker/retires.json). Si une autre fiche porte
//     déjà ce code-barres : fusion des historiques (même magasin) ou offre seulement (autre magasin).
//  2. Même adresse pour une fiche Vanden Borre et sa reprise bol ou Coolblue du 15/12 : la reprise reste, sauf si elle est périmée
//     (plus relevée depuis 10 jours, src/lib/data.ts) alors que Vanden Borre est en stock.
//  3. Même code-barres sur plusieurs fiches belges, zéros de tête ignorés (« 0017817852470 » chez bol, « 17817852470 » chez Coolblue) : une seule
//     reste. D'abord une fiche encore relevée (10 jours), puis l'historique le plus long, puis le relevé le plus récent. Les relevés ne recréent
//     plus ces doublons : ils rapprochent les codes sans leurs zéros (code, scripts/garder.mjs).
// La fiche supprimée devient une offre de la fiche gardée (data/offers.json, h plafonné à 120 comme listes.mjs). Une offre vue il y a plus de
// 8 jours serait purgée par les relevés : ses prix vont alors dans data/anciens.json (« fiche|magasin », jamais purgé), avec ses prix d'archives.
// node scripts/vandenborre-doublons.mjs [--dry] [copie de la branche donnees-bol]
//   --dry : compte seulement. Avec le flux (catalogue.json), les prix d'un autre produit écrits sur une fiche à l'id tronqué sont retirés.
import fs from "node:fs";
import path from "node:path";
import { idOf, slugify } from "./collect.mjs";
import { prixFiche, vraisemblable } from "./garder.mjs";
import { MARCHANDS_NL, SEULS_NL, slugDe } from "../config/langues.mjs";
import { MERCHANTS, SEULS_FR } from "../config/merchants.mjs";
// QA_DONNEES : dossier data/ fabriqué pour les tests (tests/doublons-codes.test.mjs), avec worker/retires.json à côté.
const RACINE = process.env.QA_DONNEES ? path.dirname(process.env.QA_DONNEES) : path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), DATA = path.join(RACINE, "data"), DIR = path.join(DATA, "products");
const args = process.argv.slice(2), DRY = args.includes("--dry"), FLUX = args.find((a) => !a.startsWith("--"));
// Lecture sans valeur de secours : un fichier illisible arrête tout, plutôt que d'être réécrit vide.
const F = Object.fromEntries(["offers", "anciens", "archives", "bol", "nl", "photos"].map((k) => [k, path.join(DATA, `${k}.json`)])), WF = path.join(RACINE, "worker", "retires.json");
const lire = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const of = lire(F.offers), O = of.offers, an = lire(F.anciens), ar = lire(F.archives), bol = lire(F.bol), nl = lire(F.nl), ph = lire(F.photos), W = lire(WF);
const P = new Map(); for (const f of fs.readdirSync(DIR)) { const r = lire(path.join(DIR, f)); if (f === `${r.id}.json`) P.set(r.id, r); }
const n = { renommees: 0, fusionnees: 0, offres: 0, sansCode: 0, corrigees: 0, pointsRetires: 0, nonVerifiees: 0, reprisesGardees: 0, vandenborreGardees: 0, sansOffreVive: 0, prolongees: 0, photos: 0, redirections: 0, redirectionsNl: 0, nonTraites: 0, codesOffres: 0, codesFusionnes: 0, codesEcartPrix: 0 };
const touchees = new Set(), supprimees = new Set();
const code = (g) => String(g ?? "").replace(/^0+/, ""), belge = (r) => !SEULS_NL.has(r.merchant) && !SEULS_FR.has(r.merchant);
const perime = (d, jours) => Date.now() - Date.parse(d) > jours * 864e5;
// Points [jour, prix, …] : un par jour (le premier cité gagne), dans l'ordre des jours.
const parJour = (...l) => [...new Map(l.flat().toReversed().map((x) => [x[0], x])).values()].sort((a, b) => a[0].localeCompare(b[0]));
// Le h d'une offre ne garde que les changements de prix (listes.mjs, garder.mjs).
const changements = (pts) => pts.filter((x, i, t) => i === 0 || x[1] !== t[i - 1][1]).map(([d, p]) => [d, p]);
const galerie = (id) => Array.isArray(ph[id]) && ph[id].length > 0;
// Adresse de la fiche sur wanneerkopen.com, ou null si elle n'y est pas : mêmes règles que nl/patchs.mjs (src/lib/data.ts du site néerlandais).
const slugNl = (r) => MARCHANDS_NL.has(r.merchant) && (r.merchant !== "maxizoo" || nl.p[r.id]) ? slugDe({ ...r, name: r.name.replace(/\s+/g, " ") }, nl) : null;
// Ancienne adresse -> adresse de la fiche qui reste (worker/index.js : texte = slug de la fiche). La variante France suit la liste belge.
function rediriger(vieux, y) {
  if (vieux.slug !== y.slug) { W.fiches.be[vieux.slug] = y.slug; n.redirections++; }
  const neuf = slugNl(y); if (vieux.nl && neuf && neuf !== vieux.nl) { W.fiches.nl[vieux.nl] = neuf; n.redirectionsNl++; }
}
// Archives (anciens.json, et l'état de leur lecture) rangées sous l'id qui disparaît : sous la clé que donne vers(magasin de l'offre, ou null pour la fiche).
function archives(a, vers) {
  for (const [o, joindre] of [[an, (x, y) => parJour(x ?? [], y)], [ar.vu ?? {}, (x, y) => x ?? y]])
    for (const k of Object.keys(o)) if (k === a || k.startsWith(`${a}|`)) { const c = vers(k.slice(a.length + 1) || null); o[c] = joindre(o[c], o[k]); delete o[k]; }
}
// Ce que les autres fichiers rangent sous l'id a passe à la fiche y. m : magasin de la fiche disparue quand elle devient une offre de y.
function reporter(a, y, m) {
  const l = O[a] ?? {}; delete O[a];
  for (const [m2, o] of Object.entries(l)) {
    // Prix du magasin de y noté sur l'autre fiche : il prolonge le relevé de y s'il est plus récent.
    if (m2 === y.merchant) { if (o.d > y.lastSeen) { y.history.push({ d: o.d, p: o.p, s: o.s ? 1 : 0 }); y.lastSeen = o.d; n.prolongees++; } continue; }
    const c = (O[y.id] ||= {}), o1 = c[m2]; c[m2] = o1 ? { ...(o1.d >= o.d ? o1 : o), h: changements(parJour(o1.h ?? [], o.h ?? [])).slice(-120) } : o;
  }
  archives(a, (m2) => m2 === null ? (m ? `${y.id}|${m}` : y.id) : m2 === y.merchant ? y.id : `${y.id}|${m2}`);
  // Courbe des prix de bol : inutile sur une fiche bol (c'est son relevé).
  const b = bol[a]; if (b) { if (y.merchant !== "bol" && b.h?.length) { const c = (bol[y.id] ||= { h: [] }); c.h = parJour(c.h, b.h).slice(-200); if ((b.v ?? "") > (c.v ?? "")) c.v = b.v; } delete bol[a]; }
  // Adresses du même produit chez les magasins comparés (scripts/offers.mjs) : elles suivent la fiche gardée.
  for (const t of Object.values(of.map ?? {})) if (t[a]) { t[y.id] ??= t[a]; delete t[a]; }
  if (!m && nl.p[a] && !nl.p[y.id]) nl.p[y.id] = nl.p[a]; delete nl.p[a];
  if (!m && a in ph && !(y.id in ph)) ph[y.id] = ph[a]; delete ph[a];
}
// La fiche x disparaît : son relevé devient l'offre de son magasin sur la fiche y.
function absorber(x, y) {
  // À date égale l'offre déjà posée gagne : elle porte le prix du jour même quand la fiche attend la confirmation d'un écart (doubt).
  const m = x.merchant, vieux = { slug: x.slug, nl: slugNl(x) }, o = O[y.id]?.[m], d = x.history.at(-1), vif = o && o.d >= x.lastSeen ? o : { u: x.url, p: d.p, s: d.s, d: x.lastSeen };
  const pts = parJour([[vif.d, vif.p, vif.s ? 1 : 0]], x.history.map((h) => [h.d, h.p, h.s]), (o?.h ?? []).map(([j, p]) => [j, p, 1])), h = changements(pts), cle = `${y.id}|${m}`;
  if (perime(vif.d, 8)) { if (O[y.id]) delete O[y.id][m]; an[cle] = parJour(an[cle] ?? [], pts); n.sansOffreVive++; }
  else { (O[y.id] ||= {})[m] = { u: vif.u, p: vif.p, s: vif.s, d: vif.d, h: h.slice(-120) }; if (h.length > 120) an[cle] = parJour(an[cle] ?? [], h.slice(0, -120).map(([j, p]) => [j, p, 1])); }
  // Fiche gardée sans aucune photo (reprise du 15/12) : celle de la fiche supprimée.
  if (!y.image && !galerie(y.id) && x.image) { y.image = x.image; if (galerie(x.id)) ph[y.id] = ph[x.id]; n.photos++; }
  reporter(x.id, y, m);
  if (O[y.id] && !Object.keys(O[y.id]).length) delete O[y.id];
  P.delete(x.id); supprimees.add(x.id); touchees.add(y.id); rediriger(vieux, y);
}
// La fiche r disparaît dans la fiche y du même magasin : un point par jour, celui de la fiche en place gagne.
function fusionner(r, y) {
  const vieux = { slug: r.slug, nl: slugNl(r) }, jours = new Set(y.history.map((h) => h.d)); y.history = [...y.history, ...r.history.filter((h) => !jours.has(h.d))].sort((a, b) => a.d.localeCompare(b.d));
  if (r.firstSeen < y.firstSeen) y.firstSeen = r.firstSeen; if (r.lastSeen > y.lastSeen) { y.lastSeen = r.lastSeen; y.seenAt = r.seenAt; }
  reporter(r.id, y); P.delete(r.id); supprimees.add(r.id); touchees.add(y.id); rediriger(vieux, y);
}
const doubles = () => [...Map.groupBy(P.values(), (r) => r.slug).values()].filter((l) => l.length > 1);
const fautives = () => [...P.values()].filter((r) => r.merchant === "vandenborre" && !/^vandenborre-\d{13}$/.test(r.id));
const avant = { doubles: doubles().length, fautives: fautives().length, fiches: P.size };

// 1. Fiches à l'adresse dans l'id.
const VDB = MERCHANTS.find((m) => m.id === "vandenborre"), cat = FLUX ? lire(path.join(FLUX, "catalogue.json")) : null, lignes = cat?.c?.[VDB.awin] ?? [];
const parEan = new Map(lignes.map((x) => [code(x[0]), x])), parId = Map.groupBy(lignes, (x) => idOf(VDB, x[4]));
const ailleurs = new Map(); for (const r of P.values()) if (r.merchant !== "vandenborre" && belge(r) && r.gtin && r.history?.length) ailleurs.set(code(r.gtin), r);
for (const r of fautives()) {
  const g13 = /^\d{8,13}$/.test(r.gtin ?? "") ? r.gtin.padStart(13, "0") : null; if (!g13) { n.sansCode++; continue; }
  // Id tronqué à 80 caractères : plusieurs produits du flux ont écrit leur prix sur cette fiche. Le flux dit lesquels ne sont pas les siens.
  if (r.id.length >= 92) {
    const x = parEan.get(code(g13)), intrus = new Set((parId.get(r.id) ?? []).filter((y) => y !== x).map((y) => y[3])), jour = cat?.genere.slice(0, 10);
    const faux = x ? r.history.filter((h) => h.p !== x[3] && intrus.has(h.p)) : [];
    if (!x) n.nonVerifiees++;
    else if (faux.length) {
      r.history = r.history.filter((h) => !faux.includes(h));
      if (faux.some((h) => h.d === jour) || !r.history.length) { r.history.push({ d: jour, p: x[3], s: x[7] ? 1 : 0 }); r.history.sort((a, b) => a.d.localeCompare(b.d)); }
      for (const k of ["doubt", "doubtDay", "doubtAt"]) delete r[k]; n.corrigees++; n.pointsRetires += faux.length;
    }
  }
  const vieux = { id: r.id, slug: r.slug, nl: slugNl(r) }, nid = `vandenborre-${g13}`, autre = ailleurs.get(code(g13)), deja = P.get(nid);
  if (autre) { absorber(r, autre); n.offres++; }
  else if (deja) {
    // Même produit déjà suivi sous le bon id.
    fusionner(r, deja); n.fusionnees++;
  } else {
    P.delete(r.id); supprimees.add(r.id); Object.assign(r, { id: nid, slug: `${slugify(r.name)}-${g13.slice(-7)}`, gtin: g13 });
    P.set(nid, r); touchees.add(nid); reporter(vieux.id, r); rediriger(vieux, r); n.renommees++;
  }
}

// 2. Une adresse, deux fiches : Vanden Borre et sa reprise chez un autre magasin (même code-barres).
for (const l of doubles()) {
  const v = l.find((r) => r.merchant === "vandenborre"), k = l.find((r) => r.merchant !== "vandenborre");
  if (l.length > 2 || !v || !k || !belge(k) || code(v.gtin) !== code(k.gtin)) { n.nonTraites++; console.log(`[doublons] non traité : ${l.map((r) => r.id).join(", ")} (${l[0].slug})`); continue; }
  if (perime(k.lastSeen, 10) && !perime(v.lastSeen, 10) && v.history.at(-1).s) { absorber(k, v); n.vandenborreGardees++; } else { absorber(v, k); n.reprisesGardees++; }
}

// 3. Un code-barres, plusieurs fiches belges.
const points = (r) => r.history.filter((h) => !h.a).length, memeCode = () => [...Map.groupBy([...P.values()].filter((r) => r.gtin && belge(r) && r.history?.length), (r) => code(r.gtin)).values()].filter((l) => l.length > 1);
const codesAvant = memeCode().length, exemples = [];
for (const l of memeCode()) {
  l.sort((a, b) => Number(perime(a.lastSeen, 10)) - Number(perime(b.lastSeen, 10)) || points(b) - points(a) || b.lastSeen.localeCompare(a.lastSeen) || a.id.localeCompare(b.id));
  const y = l[0];
  for (const x of l.slice(1)) {
    // Prix sans rapport (vraisemblable, garder.mjs) : autre conditionnement sous le même code, les deux fiches restent et rien n'est comparé.
    if (!vraisemblable(prixFiche(x), prixFiche(y))) { n.codesEcartPrix++; console.log(`[doublons] non réuni, prix sans rapport : ${x.id} (${prixFiche(x)} €) et ${y.id} (${prixFiche(y)} €)`); continue; }
    exemples.push(`${x.id} (${points(x)} points, vu le ${x.lastSeen}, ${prixFiche(x)} €) -> ${y.id} (${points(y)} points, vu le ${y.lastSeen}, ${prixFiche(y)} €)`);
    if (x.merchant === y.merchant) { fusionner(x, y); n.codesFusionnes++; } else { absorber(x, y); n.codesOffres++; }
  }
}
// Une ancienne adresse qui menait à une fiche retirée à ce passage mène tout droit à la fiche gardée (un seul saut).
for (const t of [W.fiches.be, W.fiches.nl]) for (const [k, v] of Object.entries(t)) if (t[v] && t[v] !== k) t[k] = t[v];

const ecrit = !DRY && (touchees.size > 0 || supprimees.size > 0);
if (ecrit) {
  for (const id of touchees) if (P.has(id)) fs.writeFileSync(path.join(DIR, `${id}.json`), JSON.stringify(P.get(id)));
  for (const id of supprimees) if (!P.has(id)) fs.rmSync(path.join(DIR, `${id}.json`), { force: true });
  // Mêmes écritures que les relevés (bol-flux-appliquer.mjs, noms-nl.mjs, photos.mjs, archives.mjs) : pas de différence de forme.
  const trie = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(F.offers, JSON.stringify(of)); fs.writeFileSync(F.anciens, JSON.stringify(an)); fs.writeFileSync(F.archives, JSON.stringify(ar)); fs.writeFileSync(F.bol, JSON.stringify(bol));
  fs.writeFileSync(F.nl, JSON.stringify({ ...nl, p: trie(nl.p) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
  fs.writeFileSync(F.photos, JSON.stringify(trie(ph)) + "\n");
  fs.writeFileSync(WF, JSON.stringify(W).replace(/,"/g, ',\n"'));
}
console.log(`[doublons] ${DRY ? "à blanc" : ecrit ? "écrit" : "rien à faire"} : fiches ${avant.fiches} -> ${P.size}, adresses en double ${avant.doubles} -> ${doubles().length}, ids fautifs ${avant.fautives} -> ${fautives().length}, codes-barres en double ${codesAvant} -> ${memeCode().length}`);
if (exemples.length) console.log(`[doublons] fiche retirée -> fiche gardée (10 sur ${exemples.length}) :\n  ${exemples.filter((_, i) => i % Math.ceil(exemples.length / 10) === 0).slice(0, 10).join("\n  ")}`);
console.log(`[doublons] ${JSON.stringify(n)}`);
if (n.nonVerifiees) console.log(`[doublons] ${n.nonVerifiees} fiches à l'id tronqué non vérifiées${FLUX ? " (absentes du flux)" : " : relancer avec la copie de la branche donnees-bol"}`);
