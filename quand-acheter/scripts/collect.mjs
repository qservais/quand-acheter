// Collecteur autonome : lancé chaque jour par GitHub Actions (gratuit), écrit dans data/ puis commit.
// Respecte robots.txt (Disallow simples), 1 requête / 1,5 s par domaine, ne lit que des prix publics.
import { RANGEMENT } from "../config/rangement.mjs";
import { codeProduit } from "./codes.mjs";
import fs from "node:fs/promises";
import { propre } from "../config/noms-nl.mjs";
import path from "node:path";
import { MERCHANTS } from "../config/merchants.mjs";
import { parseLink } from "../config/links.mjs";
import { CATEGORIES, categorize } from "../config/categories.mjs";
import { lire } from "./fichiers.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DATA = path.join(ROOT, "data");
const PER_CATEGORY = Number(process.env.PER_CATEGORY || 40); // produits suivis par catégorie et marchand
const DELAY = Number(process.env.DELAY_MS || 1500);
const MAX_MINUTES = Number(process.env.MAX_MINUTES || 40);
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)";
const started = Date.now();
const today = new Date().toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const GONE = Symbol("gone"); // page supprimée par le marchand
async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9" }, redirect: "follow", signal: AbortSignal.timeout(20000) });
      if (r.ok) return await r.text();
      if (r.status === 404 || r.status === 410) return GONE;
    } catch {}
    await sleep(3000 * (i + 1));
  }
  return null;
}

export async function robots(origin) {
  let txt = "";
  try {
    const r = await fetch(origin + "/robots.txt", { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) });
    // Sans robots.txt lisible (403, 5xx…), on ne relève rien. Un 404 signifie « pas de règles ».
    if (r.ok) txt = await r.text(); else if (r.status !== 404) { console.log(`::warning::[robots] ${origin} : HTTP ${r.status}, marchand ignoré.`); return null; }
  } catch { console.log(`::warning::[robots] ${origin} injoignable, marchand ignoré.`); return null; }
  if (/<html/i.test(txt)) { console.log(`::warning::[robots] ${origin} : réponse invalide, marchand ignoré.`); return null; }
  const rules = []; let applies = false, inAgents = false;
  for (const raw of txt.split("\n")) {
    const line = raw.replace(/#.*/, "").trim();
    const [k, ...v] = line.split(":"); const val = v.join(":").trim();
    // Plusieurs User-agent à la suite partagent les mêmes règles.
    if (/^user-agent$/i.test(k.trim())) { const me = val === "*" || /quandacheter/i.test(val); applies = inAgents ? applies || me : me; inAgents = true; continue; }
    if (k.trim()) inAgents = false;
    if (applies && /^disallow$/i.test(k.trim()) && val) rules.push(val);
  }
  const toRe = (r) => new RegExp("^" + r.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
  const res = rules.map(toRe);
  return (u) => { const x = new URL(u), p = x.pathname + x.search; return !res.some((re) => re.test(p)); };
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));

async function discover(m, need, rejected, known) {
  // Parcourt l'index de sitemaps jusqu'à trouver assez de produits par catégorie.
  const found = {}; const queue = [m.sitemapIndex, ...(m.sitemaps || [])], stats = [], missed = []; let seen = 0;
  while (queue.length && seen < 750 && Date.now() - started < 25 * 60000) {
    const xml = await get(queue.shift()); seen++; await sleep(500);
    if (!xml || xml === GONE) continue;
    stats.push(locs(xml).length);
    for (const u of locs(xml)) {
      if (/\.xml(\.gz)?$/.test(u)) { queue.push(u); continue; }
      if (!m.productUrl.test(u) || rejected.has(u)) continue;
      const cat = categorize(decodeURIComponent(u));
      if (!cat && missed.length < 40 && /(samsung|lg-|sony|philips|tcl|hisense|panasonic).*(\b4k|\b8k|led|uhd|-tv)/i.test(u)) missed.push(u.split("/").pop());
      if (!cat || (need[cat] ?? 0) <= 0 || known.has(u)) continue;
      known.add(u);
      (found[cat] ||= []).push(u);
    }
  }
  console.log(`[${m.id}] adresses lues par sitemap :`, stats.length, "fichiers,", stats.reduce((a, b) => a + b, 0), "adresses");
  // Les références les plus récentes d'abord : ce sont celles que l'on cherche et qui restent en vente.
  const num = (u) => Number(u.match(/\/(\d{4,})\b/)?.[1] ?? 0);
  // Un tour par modèle avant les autres couleurs et capacités, pour ne pas remplir un rayon avec un seul produit.
  const model = (u) => u.split("/").pop().split("-").slice(0, 4).join("-");
  for (const c in found) {
    const turn = {}, list = found[c].sort((a, b) => num(b) - num(a)).map((u) => { const k = model(u); turn[k] = (turn[k] ?? -1) + 1; return [turn[k], u]; });
    found[c] = list.sort((a, b) => a[0] - b[0] || num(b[1]) - num(a[1])).slice(0, need[c]).map((x) => x[1]);
  }
  if (missed.length) console.log(`[${m.id}] téléviseurs possibles non classés :`, missed.join(" "));
  return found;
}

export function extractProduct(html) {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(m[1].trim().replace(/,(\s*[}\]])/g, "$1")); } catch { continue; }
    const items = [].concat(d["@graph"] || d);
    for (const x of items) {
      if (!x || ![].concat(x["@type"]).includes("Product")) continue;
      let o = [].concat(x.offers || [])[0]; if (!o) continue;
      if (o["@type"] === "AggregateOffer") o = { ...o, price: o.lowPrice };
      const price = Number(String(o.price ?? "").replace(",", "."));
      if (!price) continue;
      return {
        name: propre(String(x.name || "").replace(/\s+/g, " ")),
        brand: typeof x.brand === "string" ? x.brand : x.brand?.name || null,
        image: [].concat(x.image || [])[0] || null,
        gtin: x.gtin13 || x.gtin || x.gtin12 || x.ean || null,
        mpn: x.mpn || null,
        price, currency: o.priceCurrency || "EUR",
        inStock: !/OutOfStock|SoldOut|Discontinued/i.test(o.availability || ""),
      };
    }
  }
  return null;
}

export const slugify = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const readJson = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };

// Quand les règles de classement changent, les produits déjà suivis sont rangés à nouveau.
async function reconcile(m, t, rejected) {
  const old = Object.entries(t).flatMap(([c, us]) => us.map((u) => [c, u])), next = {};
  let moved = 0, out = 0;
  for (const [c, u] of old) {
    const file = path.join(DATA, "products", `${idOf(m, u)}.json`), rec = await readJson(file, null);
    const cat = rec?.asked ? rec.category : categorize(`${rec?.name ?? ""} ${decodeURIComponent(u)}`);
    if (!cat) { rejected.add(u); out++; if (rec) await fs.rm(file, { force: true }); continue; }
    if (cat !== c) moved++;
    if (rec && rec.category !== cat) { rec.category = cat; await fs.writeFile(file, JSON.stringify(rec)); }
    if (!(next[cat] ||= []).includes(u)) next[cat].push(u);
  }
  for (const c of Object.keys(t)) delete t[c];
  Object.assign(t, next);
  if (moved || out) console.log(`[${m.id}] reclassés : ${moved}, retirés : ${out}`);
}
// Note le prix lu. Un écart de plus de 40 % doit être revu à un autre passage (deux heures au moins) avant d'être retenu.
// Le jour n'a qu'un point : un nouveau passage remplace le prix du matin par le prix actuel.
export function noter(out, p, now = new Date()) {
  const day = now.toISOString().slice(0, 10), at = now.toISOString().slice(0, 16) + "Z", last = out.history.filter((h) => !h.a).at(-1);
  if (last && Math.abs(p.price - last.p) / last.p > 0.4) {
    const vu = out.doubt && Math.abs(out.doubt - p.price) / p.price < 0.1 && now - Date.parse(out.doubtAt ?? `${out.doubtDay}T00:00Z`) > 1.5 * 36e5; // flux relus toutes les deux heures : le suivant confirme
    if (!vu) { const meme = out.doubt && Math.abs(out.doubt - p.price) / p.price < 0.1; out.doubt = p.price; if (!meme) { out.doubtDay = day; out.doubtAt = at; } out.lastSeen = day; if (p.price > last.p) out.seenAt = at; return false; }
  }
  for (const k of ["doubt", "doubtDay", "doubtAt", "miss", "missDay"]) delete out[k];
  const pt = { d: day, p: p.price, s: p.inStock ? 1 : 0 };
  if (last?.d === day) out.history[out.history.indexOf(last)] = pt; else out.history.push(pt);
  out.lastSeen = day; out.seenAt = at; return true;
}

// Second passage dans la journée : les fiches Coolblue, en commençant par celles dont le prix peut remonter (sous leur plus haut) ou vient de bouger.
async function repasser() {
  const m = MERCHANTS.find((x) => x.id === "coolblue"), allowed = await robots(m.origin), L = [];
  if (!allowed) { process.exitCode = 2; return; }
  for (const f of await fs.readdir(path.join(DATA, "products"))) {
    const r = f.startsWith("coolblue-") && await readJson(path.join(DATA, "products", f), null); if (!r?.history?.length || r.miss) continue;
    const h = r.history.filter((x) => !x.a).slice(-5), l = h.at(-1); if (!l || (Date.now() - Date.parse(r.lastSeen)) / 864e5 > 3) continue;
    // Prix lu il y a moins de 5 heures (flux Coolblue, appliqué toutes les deux heures) : rien à relire, sauf un prix en doute.
    if (!r.doubt && Date.now() - Date.parse(r.seenAt ?? 0) < 5 * 36e5) continue;
    const bouge = new Set(h.map((x) => x.p)).size > 1, sous = l.p < Math.max(...r.history.map((x) => x.p)) * 0.97;
    L.push([(r.doubt ? 4 : 0) + (sous ? 2 : 0) + (bouge ? 1 : 0), r, f]);
  }
  L.sort((a, b) => b[0] - a[0]);
  let lus = 0, changes = 0, rates = 0;
  for (const [, r, f] of L) {
    if ((Date.now() - started) / 60000 > MAX_MINUTES || (rates >= 15 && rates > lus)) break;
    if (!allowed(r.url)) continue;
    const html = await get(r.url); await sleep(DELAY);
    const p = html && html !== GONE && extractProduct(html); if (!p) { rates++; continue; }
    lus++; const av = JSON.stringify([r.history.at(-1)?.p, r.history.at(-1)?.s, r.doubt]);
    noter(r, p);
    if (JSON.stringify([r.history.at(-1)?.p, r.history.at(-1)?.s, r.doubt]) !== av) { changes++; console.log(`[change] ${r.name} : ${JSON.parse(av)[0]} -> ${p.price}`); }
    await fs.writeFile(path.join(DATA, "products", f), JSON.stringify(r));
  }
  const mf = path.join(DATA, "meta.json"), meta = await lire(mf, {});
  await fs.writeFile(mf, JSON.stringify({ ...meta, repasse: new Date().toISOString() }, null, 1));
  if (rates > lus) process.exitCode = 2;
  console.log(`Second passage : ${lus} fiches relues sur ${L.length}, ${changes} changements, ${rates} échecs.`);
}
export const idOf = (m, url) => m.requestOnly ? parseLink(url).id ?? `${m.id}-${slugify(url)}` : `${m.id}-${(url.match(/\/(\d{4,}(?:_\d+)?)\b/) || [, slugify(url)])[1].replace("_", "-")}`; // « /02392011_001 » : déclinaison DreamLand, une fiche chacune

async function main() {
  await fs.mkdir(path.join(DATA, "products"), { recursive: true });
  // Fichiers réécrits en entier à la fin : illisibles, ils arrêtent le relevé au lieu d'être lus comme vides (scripts/fichiers.mjs).
  const tracked = await lire(path.join(DATA, "tracked.json"), {});
  const rejected = new Set(await lire(path.join(DATA, "rejected.json"), [])); // { merchantId: { cat: [urls] } }
  const avant = await lire(path.join(DATA, "meta.json"), {}), state = avant.discovered ?? {};
  let updated = 0, failed = 0, gone = 0, doneToday = false;

  const actifs = MERCHANTS.filter((m) => !m.disabled && !m.listOnly);
  for (const m of actifs) {
    const origin = m.origin;
    const allowed = await robots(origin);
    if (!allowed) continue;
    const t = (tracked[m.id] ||= {});
    if (m.requestOnly && !Object.values(t).flat().length) continue;
    await reconcile(m, t, rejected);
    const total = Object.values(t).flat().length;
    const need = Object.fromEntries(CATEGORIES.map((c) => [c.slug, (c.max ?? PER_CATEGORY) - (t[c.slug]?.length || 0)]));
    // La lecture des sitemaps est longue pour le marchand : une fois par semaine suffit.
    const age = (Date.now() - Date.parse(state[m.id] ?? 0)) / 864e5;
    if (!m.requestOnly && Object.values(need).some((n) => n > 0) && (age >= 6.5 || total < 50 || process.env.DISCOVER === "1")) {
      state[m.id] = new Date().toISOString();
      const found = await discover(m, need, rejected, new Set(Object.values(t).flat()));
      for (const [cat, urls] of Object.entries(found)) t[cat] = [...new Set([...(t[cat] || []), ...urls.filter(allowed)])];
      console.log(`[${m.id}] découverte :`, Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.length])));
    }

    // Les catégories changent d'ordre chaque jour : si le temps manque, ce ne sont pas toujours les mêmes qui attendent.
    const entries = Object.entries(t), k = entries.length ? Math.floor(Date.now() / 864e5) % entries.length : 0;
    loop: for (const [cat, urls] of [...entries.slice(k), ...entries.slice(0, k)]) {
      for (const url of [...urls]) {
        if ((Date.now() - started) / 60000 > MAX_MINUTES) { console.log("Temps max atteint, reprise demain."); break loop; }
        const id = idOf(m, url);
        const file = path.join(DATA, "products", `${id}.json`);
        const rec = await readJson(file, null);
        if (rec?.history?.at(-1)?.d === today) { doneToday = true; continue; } // déjà relevé aujourd'hui
        const html = allowed(url) ? await get(url) : null;
        await sleep(DELAY);
        if (html === GONE) {
          // Trois jours d'absence : le produit n'est plus vendu, on libère sa place. Son historique reste en ligne.
          gone++;
          if (rec && rec.missDay !== today) { rec.miss = (rec.miss ?? 0) + 1; rec.missDay = today; await fs.writeFile(file, JSON.stringify(rec)); }
          if (!rec || rec.miss >= 3) { t[cat] = t[cat].filter((u) => u !== url); rejected.add(url); }
          continue;
        }
        const p = html && extractProduct(html);
        if (!p) { failed++; continue; }
        // Fiche existante : elle garde son rayon (donné par le marchand, tri-catalogue.mjs, ou corrigé, rangement.mjs). Jusqu'au 1/01/2027 chaque relevé
        // la rangeait de nouveau d'après son seul nom, et supprimait le fichier quand le nom ne disait rien.
        const realCat = id in RANGEMENT ? RANGEMENT[id] : rec?.category ?? categorize(p.name + " " + url, p.price);
        if (!realCat) { rejected.add(url); t[cat] = t[cat].filter((u) => u !== url); await fs.rm(file, { force: true }); continue; } // accessoire : on arrête de suivre
        const out = rec || { id, slug: `${slugify(p.name)}-${id.split("-").pop()}`, merchant: m.id, url, category: cat, firstSeen: today, history: [] };
        Object.assign(out, { name: p.name, brand: p.brand, image: p.image, gtin: codeProduit(p.gtin) ?? out.gtin ?? null, mpn: p.mpn, category: realCat });
        const neuf = noter(out, p);
        await fs.writeFile(file, JSON.stringify(out));
        if (!neuf) { console.log(`[doute] ${p.name} : ${out.history.filter((h) => !h.a).at(-1)?.p} -> ${p.price}`); continue; }
        updated++;
      }
    }
  }
  await fs.writeFile(path.join(DATA, "tracked.json"), JSON.stringify(tracked, null, 1));
  await fs.writeFile(path.join(DATA, "rejected.json"), JSON.stringify([...rejected]));
  // Aucun marchand actif n'a de fiche suivie : rien à relever, le passage compte quand même comme fait.
  const aSuivre = actifs.some((m) => Object.values(tracked[m.id] || {}).flat().length);
  await fs.writeFile(path.join(DATA, "meta.json"), JSON.stringify({ ...avant, lastRun: updated || !aSuivre ? new Date().toISOString() : avant.lastRun, updated, failed, gone, discovered: state }, null, 1));
  // Échec massif : les prix lus sont gardés, mais le relevé passe en rouge et GitHub prévient par e-mail.
  if (failed + updated > 20 && failed > updated) process.exitCode = 2;
  // Seuls les marchands dont on lit encore les pages comptent (Coolblue passe par son flux Awin).
  if (!updated && !doneToday && aSuivre) process.exitCode = 2;
  // Sans fiche à lire page par page, « 0 prix relevés » ne dit rien du relevé : les prix viennent des flux (scripts/bilan-releve.mjs).
  console.log(aSuivre ? `Terminé : ${updated} prix relevés, ${failed} échecs.` : "Terminé : aucune fiche à lire page par page (prix relevés par les flux).");
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) (process.env.REPASSE === "1" ? repasser : main)().catch((e) => { console.error(e); process.exit(1); });
