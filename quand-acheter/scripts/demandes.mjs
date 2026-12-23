// Analyse des liens envoyés par les visiteurs. Chaque lien est revérifié ici : la file publique n'est jamais crue sur parole.
import fs from "node:fs/promises";
import path from "node:path";
import { estRemunere, MERCHANTS } from "../config/merchants.mjs";
import { categorize, CATEGORIES, EXCLUDE } from "../config/categories.mjs";
import { parseLink } from "../config/links.mjs";
import { extractProduct, idOf, robots, slugify } from "./collect.mjs";
import { lire } from "./fichiers.mjs";
const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)";
const SOURCE = process.env.DEMANDES_URL || "https://quandacheter.com/api/demande", PAR_JOUR = 15, TOTAL = 300, today = new Date().toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
const SALE = /[\u0000-\u001f\u007f<>{}\\`​-‏‪-‮⁦-⁩]/g;
export const propre = (t, n = 140) => String(t ?? "").replace(SALE, " ").replace(/\s+/g, " ").trim().slice(0, n);
const image = (u) => { try { const x = new URL(u); return x.protocol === "https:" && ["image.coolblue.nl", "image.coolblue.be"].includes(x.hostname) ? x.toString() : null; } catch { return null; } };
// Rayon lu dans le fil d'Ariane du magasin, quand le nom ne suffit pas. Un accessoire reste refusé.
const FIL = [["smartphones", /^(smartphones?|gsm|telephones?)$/], ["televiseurs", /^(televiseurs?|tv|televisions?)$/], ["ordinateurs-portables", /^(ordinateurs? portables?|laptops?|pc portables?)$/], ["tablettes", /^tablettes?$/], ["montres-connectees", /^(montres? connectees?|smartwatch(es)?|montres? de sport)$/], ["ecouteurs-casques", /^(ecouteurs?|casques?( audio)?|casques? et ecouteurs?|ecouteurs? et casques?)$/], ["enceintes", /^enceintes?( bluetooth| portables?| sans fil| multiroom)?$/], ["ecrans", /^(ecrans?( pc)?|moniteurs?( pc)?)$/], ["consoles", /^consoles?( de jeux?)?$/], ["appareils-photo", /^(appareils? photos?|cameras?( d action| sport)?)$/], ["machines-a-cafe", /^(machines? a cafe|machines? (a )?expresso|machines? nespresso)$/], ["aspirateurs-robots", /^(aspirateurs? robots?|robots? aspirateurs?)$/], ["aspirateurs-balais", /^aspirateurs? balais?$/], ["friteuses-air", /^(airfryers?|friteuses? (a air|sans huile))$/]];
const plat = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export function rayon(html, name, url, price, shop) {
  const t = plat(`${name} ${url.split("/").slice(3).join(" ")}`).replace(/ /g, "-"); if (EXCLUDE.test(t)) return null;
  const noms = []; for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) { let d; try { d = JSON.parse(m[1].trim()); } catch { continue; } for (const x of [].concat(d["@graph"] || d)) if (x?.["@type"] === "BreadcrumbList") for (const i of [].concat(x.itemListElement || [])) noms.push(plat(i?.name ?? i?.item?.name ?? "")); }
  let cat = null; for (const n of noms) for (const [c, re] of FIL) if (re.test(n)) cat = c;
  if (!cat && shop === "gomibo" && /\b\d{2,4} ?(go|gb)\b|\b1 ?(to|tb)\b/i.test(name) && !/ipad|tab\b|watch/i.test(name)) cat = "smartphones";
  const c = CATEGORIES.find((x) => x.slug === cat); return c && price >= Math.min(c.minPrice, 80) ? cat : null;
}
// Décide du sort d'une page déjà lue. Séparé pour être testable.
export function juger(url, finale, html) {
  const a = parseLink(url), b = parseLink(finale); if (!a.ok || !b.ok || a.shop !== b.shop || (a.shop !== "gomibo" && a.id !== b.id)) return { r: "fiche" };
  const p = extractProduct(html); if (!p || p.currency !== "EUR" || !(p.price >= 5 && p.price <= 15000)) return { r: "prix" };
  const name = propre(p.name); if (name.length < 4) return { r: "fiche" };
  const cat = categorize(`${name} ${decodeURIComponent(b.url)}`, p.price) ?? rayon(html, name, b.url, p.price, a.shop); if (!cat || !CATEGORIES.some((c) => c.slug === cat)) return { r: "rayon" };
  return { ok: true, cat, url: b.url, p: { ...p, name, brand: propre(p.brand, 40) || null, image: image(p.image), gtin: /^\d{8,14}$/.test(String(p.gtin ?? "")) ? String(p.gtin) : null, mpn: propre(p.mpn, 40) || null } };
}
// Redirections suivies une à une, seulement vers une fiche du même magasin.
export async function page(url, lire = fetch) {
  let u = url; for (let i = 0; i < 4; i++) { let r; try { r = await lire(u, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9" }, redirect: "manual", signal: AbortSignal.timeout(20000) }); } catch { return {}; }
    if (r.status >= 300 && r.status < 400) { let n; try { n = new URL(r.headers.get("location"), u).toString(); } catch { return {}; } const a = parseLink(n), b = parseLink(url); if (!a.ok || a.shop !== b.shop || n === u) return {}; u = new URL(n).protocol === "https:" ? n : n.replace(/^http:/, "https:"); await sleep(800); continue; }
    if (!r.ok || !/text\/html/i.test(r.headers.get("content-type") ?? "")) return {}; return { html: (await r.text()).slice(0, 4e6), finale: u }; }
  return {};
}
async function main() {
  const r = await fetch(SOURCE, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) }); if (!r.ok) { console.log("[demandes] file indisponible :", r.status); return; }
  const txt = await r.text(); if (txt.length > 60000) { console.log("[demandes] file trop grosse, ignorée."); return; }
  const brut = JSON.parse(txt).file; if (!Array.isArray(brut)) return;
  const f = path.join(DATA, "demandes.json"), db = await json(f, {}), tracked = await lire(path.join(DATA, "tracked.json"), {}), offers = await json(path.join(DATA, "offers.json"), { map: {} }), rejected = new Set(await lire(path.join(DATA, "rejected.json"), []));
  const suivis = Object.values(db).filter((x) => x.s === "suivi" && x.n).length, regles = {}; let lus = 0, ajoutes = 0;
  for (const x of brut.slice(0, 200)) {
    const l = parseLink(x?.u); if (!l.ok) continue; const m = MERCHANTS.find((k) => k.id === l.shop && !k.disabled); if (!m) continue;
    const id = l.id, vu = db[id]; if (vu && vu.s !== "attente" && !(vu.s === "refus" && vu.d < new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10))) continue;
    const rec = await json(path.join(DATA, "products", `${id}.json`), null); if (rec) { db[id] = { s: "suivi", slug: rec.slug, d: today }; continue; }
    // Même adresse déjà comparée pour un produit suivi.
    const jumeau = Object.entries(offers.map?.[l.shop] ?? {}).find(([, us]) => us.some((u) => parseLink(u).id === id))?.[0], rj = jumeau && await json(path.join(DATA, "products", `${jumeau}.json`), null); if (rj) { db[id] = { s: "suivi", slug: rj.slug, d: today }; continue; }
    if (ajoutes >= PAR_JOUR || lus >= PAR_JOUR * 2 || suivis + ajoutes >= TOTAL) { db[id] ??= { s: "attente", d: today }; continue; }
    // Pas de fiche chez un magasin qui ne nous rémunère pas (décision du propriétaire, 23 décembre 2026).
    if (!estRemunere(m.id)) { db[id] = { s: "refus", r: "fiche", d: today }; continue; }
    const ok = (regles[m.id] ??= await robots(m.origin)); if (!ok || !ok(l.url)) { db[id] = { s: "refus", r: "robots", d: today }; continue; }
    const { html, finale } = await page(l.url); lus++; await sleep(1500);
    if (!html) { const t = (vu?.t ?? 0) + 1; db[id] = t >= 3 ? { s: "refus", r: "fiche", d: today } : { s: "attente", t, d: today }; continue; }
    const j = juger(l.url, finale, html); if (!j.ok) { db[id] = { s: "refus", r: j.r, d: today }; continue; }
    const pid = idOf(m, j.url), file = path.join(DATA, "products", `${pid}.json`), deja = await json(file, null); if (deja) { db[id] = { s: "suivi", slug: deja.slug, d: today }; continue; }
    const slug = `${slugify(j.p.name)}-${pid.split("-").pop()}`;
    await fs.writeFile(file, JSON.stringify({ id: pid, slug, merchant: m.id, url: j.url, category: j.cat, firstSeen: today, history: [{ d: today, p: j.p.price, s: j.p.inStock ? 1 : 0 }], name: j.p.name, brand: j.p.brand, image: j.p.image, gtin: j.p.gtin, mpn: j.p.mpn, lastSeen: today, asked: today }));
    const t = ((tracked[m.id] ||= {})[j.cat] ||= []); if (!t.includes(j.url)) t.push(j.url); rejected.delete(j.url);
    db[id] = { s: "suivi", slug, n: 1, d: today }; ajoutes++;
  }
  for (const [k, v] of Object.entries(db)) if (v.s !== "suivi" && Date.now() - Date.parse(v.d) > 120 * 864e5) delete db[k];
  await fs.writeFile(f, JSON.stringify(db)); await fs.writeFile(path.join(DATA, "tracked.json"), JSON.stringify(tracked, null, 1)); await fs.writeFile(path.join(DATA, "rejected.json"), JSON.stringify([...rejected]));
  console.log(`[demandes] ${brut.length} en file, ${lus} lues, ${ajoutes} ajoutées`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((e) => { console.error("[demandes]", e.message); process.exit(1); });
