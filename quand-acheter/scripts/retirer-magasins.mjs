// Retire du site les fiches et les offres des magasins de RETIRES (config/merchants.mjs) : ceux dont aucun lien ne nous rémunère.
// Relançable : ne change rien quand il n'y a plus rien à faire. node scripts/retirer-magasins.mjs [--dry]
//  - produit aussi en stock chez bol, Coolblue ou Vanden Borre (offre de la fiche, 8 jours au plus) : la fiche devient celle de ce magasin,
//    même adresse, avec l'historique de CE magasin ; le moins cher l'emporte. La photo du magasin retiré ne reste pas : celle du nouveau arrive par
//    son flux (bol-flux-appliquer.mjs, photos.mjs). Une fiche existe déjà pour ce code-barres : l'adresse y mène.
//  - sinon : fiche supprimée, son adresse mène à son rayon (worker/retires.json).
import fs from "node:fs";
import path from "node:path";
import { code } from "./garder.mjs";
import { RETIRES } from "../config/merchants.mjs";
import { SEULS_NL, slugDe } from "../config/langues.mjs";
import { RAYONS } from "../config/adresses-nl.mjs";
const RACINE = process.env.QA_DONNEES ? path.dirname(process.env.QA_DONNEES) : path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), DATA = path.join(RACINE, "data"), DIR = path.join(DATA, "products"), DRY = process.argv.includes("--dry");
const F = Object.fromEntries(["offers", "anciens", "archives", "bol", "nl", "photos"].map((k) => [k, path.join(DATA, `${k}.json`)])), WF = path.join(RACINE, "worker", "retires.json");
// Lecture sans valeur de secours : un fichier illisible arrête tout, plutôt que d'être réécrit vide.
const lireSync = (f) => JSON.parse(fs.readFileSync(f, "utf8")), ecrireSync = (f, t) => { fs.writeFileSync(`${f}.tmp`, t); fs.renameSync(`${f}.tmp`, f); };
const of = lireSync(F.offers), O = of.offers, an = lireSync(F.anciens), ar = lireSync(F.archives), bol = lireSync(F.bol), nl = lireSync(F.nl), ph = lireSync(F.photos), W = lireSync(WF), T = W.fiches;
const P = new Map(), G = new Map(); for (const f of fs.readdirSync(DIR)) { const r = lireSync(path.join(DIR, f)); P.set(r.id, r); }
const belge = (r) => !SEULS_NL.has(r.merchant) && r.merchant !== "costway";
for (const r of P.values()) if (!RETIRES.has(r.merchant) && r.gtin && belge(r)) G.set(code(r.gtin), r);
const n = { reprises: {}, reunies: 0, supprimees: {}, offres: 0 }, ecrites = [], effacees = [];
// Fiche du magasin repreneur : l'identifiant que ses propres relevés lui donneraient, pour qu'ils la prolongent.
const idChez = (m, r, o) => { const g = r.gtin?.padStart(13, "0"); if (m === "coolblue") { const c = o.u.match(/\/(?:produit|product)\/(\d{4,8})\b/); return c && `coolblue-${c[1]}`; } return /^\d{13}$/.test(g ?? "") ? `${m}-${g}` : null; };
const slugNl = (r) => r.merchant === "zooplusnl" || nl.p[r.id] ? slugDe({ ...r, name: r.name.replace(/\s+/g, " ") }, nl) : null;
const rang = (c) => { let i = T.rayons.indexOf(c); if (i < 0) { i = T.rayons.push(c) - 1; T.rayonsNl[i] = RAYONS[c] ?? ""; } return i; };
const oublier = (id) => { for (const o of [an, ar.vu ?? {}]) for (const k of Object.keys(o)) if (k === id || k.startsWith(`${id}|`)) delete o[k]; for (const o of [O, bol, nl.p, ph, ...Object.values(of.map ?? {})]) delete o[id]; };

for (const r of [...P.values()].filter((x) => RETIRES.has(x.merchant))) {
  const vieux = { slug: r.slug, nl: slugNl(r) }, l = O[r.id] ?? {};
  const choix = belge(r) ? Object.entries(l).filter(([m, o]) => ["bol", "coolblue", "vandenborre"].includes(m) && o.s === 1 && Date.now() - Date.parse(o.d) <= 8 * 864e5 && idChez(m, r, o)).sort((a, b) => a[1].p - b[1].p)[0] : null;
  const deja = (r.gtin && belge(r) && G.get(code(r.gtin))) || (choix && P.get(idChez(choix[0], r, choix[1])));
  P.delete(r.id); effacees.push(r.id);
  if (deja) { T.be[vieux.slug] = deja.slug; const b = vieux.nl && slugNl(deja); if (vieux.nl) T.nl[vieux.nl] = b || rang(r.category); n.reunies++; oublier(r.id); continue; }
  if (choix) {
    const [m, o] = choix, id = idChez(m, r, o), courbe = m === "bol" ? bol[r.id]?.h ?? [] : [], jours = new Map([...courbe, ...(o.h ?? []), [o.d, o.p]].map(([d, p]) => [d, p])), h = [...jours].filter(([d]) => d <= o.d).sort(([a], [b]) => a.localeCompare(b)).map(([d, p]) => ({ d, p, s: 1 }));
    const y = { id, slug: r.slug, merchant: m, url: o.u, category: r.category, firstSeen: h[0].d, history: h, name: r.name, brand: r.brand, image: null, gtin: r.gtin, lastSeen: o.d };
    const reste = Object.fromEntries(Object.entries(l).filter(([k]) => k !== m && !RETIRES.has(k)));
    // Prix d'archives et courbe bol relevés chez les magasins qui restent : rangés sous la nouvelle fiche.
    for (const t of [an, ar.vu ?? {}]) for (const [k, v] of Object.entries(t)) if (k.startsWith(`${r.id}|`)) { const q = k.slice(r.id.length + 1); if (!RETIRES.has(q)) t[q === m ? id : `${id}|${q}`] ??= v; }
    if (m !== "bol" && bol[r.id]) bol[id] ??= bol[r.id];
    oublier(r.id); if (Object.keys(reste).length) O[id] = reste;
    if (vieux.nl) T.nl[vieux.nl] = rang(r.category);
    P.set(id, y); if (y.gtin) G.set(code(y.gtin), y); ecrites.push(y); n.reprises[m] = (n.reprises[m] ?? 0) + 1; continue;
  }
  if (belge(r)) T.be[vieux.slug] = rang(r.category); if (vieux.nl) T.nl[vieux.nl] = rang(r.category);
  oublier(r.id); n.supprimees[r.merchant] = (n.supprimees[r.merchant] ?? 0) + 1;
}
// Offres de ces magasins sur les autres fiches, et leurs prix d'archives (« fiche|magasin »).
for (const [id, l] of Object.entries(O)) { for (const m of RETIRES) if (l[m]) { delete l[m]; n.offres++; } if (!Object.keys(l).length) delete O[id]; }
for (const o of [an, ar.vu ?? {}]) for (const k of Object.keys(o)) if (RETIRES.has(k.split("|")[1])) delete o[k];
// Anciennes adresses qui menaient à une fiche supprimée ici : tout droit à la destination (un seul saut) ; une adresse de nouveau servie sort de la liste.
const slugs = new Set([...P.values()].map((r) => r.slug)); for (const t of [T.be, T.nl]) for (const [k, v] of Object.entries(t)) if (typeof v === "string" && v in t && t[v] !== k) t[k] = t[v];
for (const k of Object.keys(T.be)) if (slugs.has(k)) delete T.be[k];

if (!DRY && (effacees.length || n.offres)) {
  const trie = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  for (const y of ecrites) fs.writeFileSync(path.join(DIR, `${y.id}.json`), JSON.stringify(y));
  for (const id of effacees) if (!P.has(id)) fs.rmSync(path.join(DIR, `${id}.json`), { force: true });
  ecrireSync(F.offers, JSON.stringify(of)); ecrireSync(F.anciens, JSON.stringify(an)); ecrireSync(F.archives, JSON.stringify(ar)); ecrireSync(F.bol, JSON.stringify(bol));
  ecrireSync(F.nl, JSON.stringify({ ...nl, p: trie(nl.p) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n"); ecrireSync(F.photos, JSON.stringify(trie(ph)) + "\n");
  ecrireSync(WF, JSON.stringify(W).replace(/,"/g, ',\n"'));
}
console.log(`[retrait] ${DRY ? "à blanc" : "écrit"} : ${effacees.length} fiches de magasins retirés, ${P.size} fiches restantes ${JSON.stringify(n)}`);
