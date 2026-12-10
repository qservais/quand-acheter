// Anciens prix publics, lus dans deux archives ouvertes : Wayback Machine et Common Crawl. Prix belges seulement, pour tous les magasins suivis (sauf Steam, archivé en dollars).
// Rien n'est demandé aux marchands. Résultat à part (data/anciens.json) : le relevé quotidien n'est jamais gêné. Reprend où il s'est arrêté.
import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data");
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot)", FIN = Date.now() + Number(process.env.ARCHIVE_MINUTES || 300) * 60000, SINCE = process.env.ARCHIVE_SINCE || "2021", ONLY = process.env.ARCHIVE_ONLY || "";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
const OUT = path.join(DATA, "anciens.json"), ETAT = path.join(DATA, "archives.json"), pts = await json(OUT, {}), etat = await json(ETAT, { vu: {}, liste: {} });
// Produits suivis, retrouvés par numéro (Coolblue, IKEA, bol), par adresse Vanden Borre ou par adresse exacte (autres magasins).
const bolnum = new Map(), num = new Map(), adr = new Map(), ikea = new Map(), propres = new Map(), P = new Map();
// Fiche la plus récente : une archive Common Crawl déjà parcourue l'est de nouveau quand des fiches sont arrivées depuis (passage chaque semaine).
let RECENT = "";
const rayonCle = (u) => { try { return new URL(u).pathname.replace(/^\/(fr|nl)\//, "").replace(/\/$/, "").toLowerCase(); } catch { return ""; } };
for (const f of await fs.readdir(path.join(DATA, "products"))) { const r = await json(path.join(DATA, "products", f)); if (!r?.history?.length) continue; const now = r.history.at(-1).p; P.set(r.id, { now, gtin: r.gtin, u: r.url }); if ((r.firstSeen ?? "") > RECENT) RECENT = r.firstSeen; if (r.merchant === "coolblue") num.set(r.id.slice(9), r.id); if (r.merchant === "vandenborre") adr.set(rayonCle(r.url), r.id); if (r.merchant === "ikea") ikea.set(r.id.slice(5), r.id); if (r.merchant === "bol") { const b = String(r.url ?? "").match(/\/(\d{16})\/?$/); if (b) bolnum.set(b[1], r.id); } if (!["coolblue", "vandenborre", "ikea", "steam"].includes(r.merchant)) propres.set(r.url, [...(propres.get(r.url) ?? []), r.id]); }
// Offres des autres magasins : même adresse exacte, rangées sous « produit|magasin ».
const exact = new Map(), cleUrl = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, "").toLowerCase(); } catch { return ""; } };
// Une page qui porte plusieurs produits (variantes Zooplus) ne dit pas lequel est archivé : écartée.
for (const [u, l] of propres) if (l.length === 1) exact.set(cleUrl(u), l[0]);
for (const [i, l] of Object.entries((await json(path.join(DATA, "offers.json"), { offers: {} })).offers)) for (const [m, o] of Object.entries(l)) { const k = `${i}|${m}`; if (!o?.u || !(o.p > 0)) continue; P.set(k, { now: o.p }); if (!exact.has(cleUrl(o.u))) exact.set(cleUrl(o.u), k); }
// Refus d’Internet Archive (429) : on cesse de lire Wayback jusqu’au passage suivant, on ne contourne pas.
let refus = false;
async function brut(u, o = {}, n = 4) {
  for (let i = 0; i < n; i++) { try { const r = await fetch(u, { headers: { "User-Agent": UA, ...(o.range ? { Range: o.range } : {}) }, signal: AbortSignal.timeout(o.t ?? 90000) }); if (r.ok) return Buffer.from(await r.arrayBuffer()); if (r.status === 404 || r.status === 400) return null; if (r.status === 429 && u.includes("web.archive.org/web/")) { if (!refus) console.log("[wayback] 429 : Internet Archive refuse nos lectures (trafic jugé abusif) ; lectures Wayback arrêtées pour ce passage, sans insister"); refus = true; return null; } } catch {} if (Date.now() > FIN) return null; await sleep(7000 * (i + 1)); }
  return null;
}
// Produit de la page : celui dont l'adresse porte le bon numéro, ou le seul produit de la page.
export function prix(html, id) {
  const nb = (x) => Number(String(x ?? "").replace(/\s/g, "").replace(",", "."));
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(m[1].replace(/,(\s*[}\]])/g, "$1").replace(/[\u0000-\u001f]+/g, " ")); } catch { continue; }
    for (const x of [].concat(d["@graph"] || d)) {
      if (!x || ![].concat(x["@type"]).includes("Product")) continue;
      if (id && x.url && /\/\d{4,}\//.test(x.url) && !String(x.url).includes(`/${id}/`)) continue;
      const o = [].concat(x.offers || [])[0], p = nb(o?.price ?? o?.lowPrice ?? [].concat(o?.priceSpecification || [])[0]?.price);
      if (p > 0 && (!o.priceCurrency || o.priceCurrency === "EUR") && !/Used|Refurb/i.test(o.itemCondition || "")) return { p, s: /OutOfStock|SoldOut|Discontinued/i.test(o.availability || "") ? 0 : 1 };
    }
  }
  const t = html.match(/itemprop=["']price["'][^>]*content=["']([\d.,]+)/i) ?? html.match(/property=["'](?:product|og):price:amount["'][^>]*content=["']([\d.,]+)/i);
  if (t && nb(t[1]) > 0) return { p: nb(t[1]), s: 1 };
  return null;
}
function noter(id, t, x) {
  const d = `${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6, 8)}`, n = P.get(id)?.now; if (!x || !n || x.p < n * 0.3 || x.p > n * 3.5) return false;
  const l = (pts[id] ||= []); if (l.some((y) => y[0] === d)) return false; l.push([d, x.p, x.s]); l.sort((a, b) => a[0].localeCompare(b[0])); return true;
}
if (ONLY !== "ikea") delete etat.manque; if (etat.fini && ONLY !== "ikea") { delete etat.fini; delete etat.tours; delete etat.essai; }
let lus = 0, ajout = 0, echecs = 0, dernier = Date.now();
async function garder(force) { if (!force && Date.now() - dernier < 120000) return; dernier = Date.now(); await fs.writeFile(OUT, JSON.stringify(pts)); await fs.writeFile(ETAT, JSON.stringify(etat)); }
// bol : le numéro de 16 chiffres en fin d’adresse, quel que soit le texte qui le précède (« /p/-/9200… » est fréquent dans les archives).
const id = (u) => { const o = u.match(/bol\.com(?::80)?\/be\/(?:fr|nl)\/p\/[^?#]*?\/(\d{16})\/?(?:[?#]|$)/i); if (o) return bolnum.get(o[1]); const m = u.match(/coolblue\.be(?::80)?\/(?:fr\/produit|nl\/product|en\/product)\/(\d{4,8})\b/i); if (m) return num.get(m[1]); const k = u.match(/ikea\.com(?::80)?\/be\/(?:fr|nl)\/p\/[^?#]*?-(s?\d{8})\/?(?:[?#]|$)/i); if (k) return ikea.get(k[1].toLowerCase()); const v = u.replace(/:80\//, "/"); return (/vandenborre\.be/i.test(v) ? adr.get(rayonCle(v)) : undefined) ?? exact.get(cleUrl(v)); };
// Une capture par produit et par mois (deux en novembre), jamais relue.
const cle = (t) => t.slice(0, 6) + (t.slice(4, 6) === "11" && Number(t.slice(6, 8)) > 18 ? "b" : "");
const neuf = (i, t) => { const v = (etat.vu[i] ||= ""); return !v.includes(`,${cle(t)}`); }, fait = (i, t) => { etat.vu[i] = (etat.vu[i] ?? "") + `,${cle(t)}`; };
// Numéro à retrouver dans la page Coolblue ; rien à vérifier pour une adresse exacte.
const seul = (i) => (/^coolblue-\d+$/.test(i) ? i.slice(9) : null);
async function liste(prefixe) {
  // Listes longues demandées par tranches, avec clé de reprise. Une liste trop longue pour un passage (bol) reprend au suivant là où elle s'est arrêtée.
  const rep = (etat.reprise ||= {}), out = []; let k = rep[prefixe] ?? "";
  for (let n = 0; n < 60 && Date.now() < FIN; n++) {
    const b = await brut(`https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(prefixe)}&matchType=prefix&fl=timestamp,original&filter=statuscode:200&filter=mimetype:text/html&from=${SINCE}&limit=25000&showResumeKey=true${k ? `&resumeKey=${encodeURIComponent(k)}` : ""}`, { t: 240000 }); await sleep(3000);
    if (!b) { if (k) rep[prefixe] = k; console.log(`liste interrompue : ${prefixe} (${out.length})`); return { out, fini: false }; }
    const l = b.toString().split("\n"), i = l.findIndex((x) => x === ""); const rows = (i >= 0 ? l.slice(0, i) : l).filter(Boolean); for (const r of rows) { const s = r.indexOf(" "), u = r.slice(s + 1), x = id(u); if (x) out.push([x, r.slice(0, s), u]); }
    k = i >= 0 ? (l[i + 1] ?? "").trim() : ""; if (!k) { delete rep[prefixe]; return { out, fini: true }; }
  }
  rep[prefixe] = k; return { out, fini: false };
}
async function wayback() {
  for (const [nom, pre] of [["bol-fr", "bol.com/be/fr/p/"], ["bol-nl", "bol.com/be/nl/p/"], ["nl", "coolblue.be/nl/product/"], ["fr", "coolblue.be/fr/produit/"], ["en", "coolblue.be/en/product/"], ["vdb", "vandenborre.be/fr/"], ["gomibo", "gomibo.be/fr/"], ["alternate", "fr.alternate.be/"], ["electrodepot", "electrodepot.be/fr/"], ["bricolage", "mr-bricolage.be/"], ["zooplus", "zooplus.be/shop/"], ["zooplus-nl", "zooplus.nl/shop/"], ["maxizoo", "maxizoo.be/"]]) {
    if (Date.now() > FIN || refus) return;
    const rd = ((etat.rend ||= {})[`wb:${nom}`] ||= [0, 0]); if (rd[0] >= 150 && !rd[1] && new Date().getUTCDate() !== 1) { console.log(`[wayback ${nom}] source stérile (${rd[0]} pages, 0 prix), réessai le 1er du mois`); continue; }
    const { out, fini } = await liste(pre); console.log(`[wayback ${nom}] ${out.length} captures de nos produits`);
    if (!fini) etat.manque = true; const l0 = lus, a0 = ajout, e0 = echecs; await lire(out); rd[0] += lus - l0; rd[1] += ajout - a0;
    // Captures listées mais illisibles (Internet Archive en panne, délai dépassé) : visible dans le journal, relues au passage suivant.
    if (echecs > e0 || out.length) console.log(`[wayback ${nom}] ${lus - l0} pages lues, ${echecs - e0} échecs de lecture, ${ajout - a0} prix`);
  }
}
// Captures lues des plus récentes aux plus anciennes, une par produit et par mois.
// Un mois par produit à chaque tour : chaque produit reçoit un ancien prix avant qu’un seul en reçoive dix.
async function lire(out) {
  const par = new Map(); for (const r of out) if (neuf(r[0], r[1])) (par.get(r[0]) ?? par.set(r[0], new Map()).get(r[0])).set(cle(r[1]), r);
  const files = [...par.values()].map((m) => [...m.values()].sort((a, b) => b[1].localeCompare(a[1])));
  for (let k = 0; files.some((l) => k < l.length); k++) for (const l of files) {
    const r = l[k]; if (!r) continue; const [i, t, u] = r;
    if (Date.now() > FIN || refus) return; if (!neuf(i, t)) continue;
    const b = await brut(`https://web.archive.org/web/${t}id_/${u}`, { t: 60000 }, 2); await sleep(4000); if (!b) { echecs++; continue; } lus++; fait(i, t);
    if (noter(i, t, prix(b.toString("utf8"), seul(i)))) ajout++; await garder();
  }
}
// IKEA seul (ARCHIVE_ONLY=ikea) : captures de nos numéros, quel que soit le texte de l'adresse, en fr et en nl.
// Filtre limité au nom de gamme (« vretstorp-… ») : sur tout ikea.com/be/fr/p/, le serveur abandonne (504).
async function ikeaSeul() {
  const nl = (await json(path.join(DATA, "nl.json"), { p: {} })).p, gamme = (u) => u?.match(/\/p\/([a-z0-9]+)-/)?.[1], g = new Map();
  for (const [n, i] of ikea) for (const [l, x] of [["fr", gamme(P.get(i).u)], ["nl", gamme("/" + (nl[i]?.[1] ?? "")) ?? gamme(P.get(i).u)]]) if (x) (g.get(`${l}/p/${x}-`) ?? g.set(`${l}/p/${x}-`, []).get(`${l}/p/${x}-`)).push(n);
  for (const [pre, ns] of g) for (let k = 0; k < ns.length; k += 30) {
    if (Date.now() > FIN) return; const re = `original:.*-(${ns.slice(k, k + 30).join("|")})/?$`;
    const b = await brut(`https://web.archive.org/cdx/search/cdx?url=ikea.com/be/${pre}&matchType=prefix&filter=${encodeURIComponent(re)}&filter=statuscode:200&filter=mimetype:text/html&from=${SINCE}&fl=timestamp,original&limit=25000`, { t: 240000 }); await sleep(3000);
    if (!b) { console.log(`[ikea ${pre}] liste interrompue`); continue; }
    const out = []; for (const r of b.toString().split("\n").filter(Boolean)) { const s = r.indexOf(" "), u = r.slice(s + 1), x = id(u); if (x) out.push([x, r.slice(0, s), u]); }
    console.log(`[ikea ${pre}] ${out.length} captures de nos produits`); await lire(out);
  }
}
async function commoncrawl() {
  const c = JSON.parse((await brut("https://index.commoncrawl.org/collinfo.json"))?.toString() ?? "[]").filter((x) => x.id.slice(8, 12) >= SINCE);
  for (const k of c) for (const pre of ["www.vandenborre.be/fr/*", "www.coolblue.be/nl/product/*", "www.coolblue.be/fr/produit/*", "www.coolblue.be/en/product/*", "www.bol.com/be/fr/p/*", "www.bol.com/be/nl/p/*", "www.gomibo.be/fr/*", "fr.alternate.be/*", "www.electrodepot.be/fr/*", "www.ikea.com/be/fr/p/*", "www.ikea.com/be/nl/p/*", "www.mr-bricolage.be/*", "www.zooplus.be/shop/*", "www.zooplus.nl/shop/*", "www.maxizoo.be/*"]) {
    const cl = `${k.id}|${pre}`; if ((typeof etat.liste[cl] === "string" ? etat.liste[cl] >= RECENT : false) || Date.now() > FIN) continue;
    // Source stérile (150 pages lues sans un seul prix : pages archivées sans prix lisible) : réessayée seulement le 1er du mois.
    const rd = ((etat.rend ||= {})[pre] ||= [0, 0]); if (rd[0] >= 150 && !rd[1] && new Date().getUTCDate() !== 1) continue;
    const b = await brut(`https://index.commoncrawl.org/${k.id}-index?url=${encodeURIComponent(pre)}&output=json&fl=url,timestamp,filename,offset,length&filter=status:200`, { t: 120000 }); await sleep(2500);
    if (b === null) { if (Date.now() < FIN) etat.essai = { ...(etat.essai ?? {}), [cl]: (etat.essai?.[cl] ?? 0) + 1 }; if ((etat.essai?.[cl] ?? 0) >= 3) { etat.liste[cl] = new Date().toISOString().slice(0, 10); delete etat.essai[cl]; } continue; }
    const rows = [], brisee = []; for (const x of b.toString().split("\n")) if (x[0] === "{") { try { rows.push(JSON.parse(x)); } catch { brisee.push(1); } }
    // Réponse coupée : on prend ce qui est lisible et on redemandera la liste (trois fois au plus).
    let n = 0, complet = !brisee.length; if (!complet && (etat.essai = { ...(etat.essai ?? {}), [cl]: (etat.essai?.[cl] ?? 0) + 1 })[cl] >= 3) complet = true;
    for (const r of rows) { const i = id(r.url); if (!i || !neuf(i, r.timestamp)) continue; if (Date.now() > FIN) { complet = false; break; }
      const o = Number(r.offset), w = await brut(`https://data.commoncrawl.org/${r.filename}`, { range: `bytes=${o}-${o + Number(r.length) - 1}`, t: 60000 }, 2); await sleep(300); if (!w) continue; lus++; rd[0]++; fait(i, r.timestamp);
      let h; try { h = zlib.gunzipSync(w).toString(/vandenborre/.test(r.url) ? "latin1" : "utf8"); } catch { continue; } if (noter(i, r.timestamp, prix(h, seul(i)))) { ajout++; n++; rd[1]++; } await garder(); }
    if (complet) { etat.liste[cl] = new Date().toISOString().slice(0, 10); if (etat.essai) delete etat.essai[cl]; } console.log(`[cc ${k.id}] ${pre} : ${rows.length} pages, ${n} prix`);
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  if (ONLY === "ikea") await ikeaSeul(); else { if (ONLY !== "cc") { await wayback(); if (!refus) await ikeaSeul(); } if (ONLY !== "wayback") await commoncrawl(); } if (Date.now() < FIN && !ONLY && (!etat.manque || (etat.tours = (etat.tours ?? 0) + 1) >= 8)) etat.fini = new Date().toISOString().slice(0, 10); await garder(true);
  const v = Object.values(pts); console.log(`FIN ${lus} pages lues, ${echecs} échecs de lecture, ${ajout} prix ajoutés ; total ${v.reduce((a, l) => a + l.length, 0)} prix sur ${v.filter((l) => l.length).length} produits`);
}
