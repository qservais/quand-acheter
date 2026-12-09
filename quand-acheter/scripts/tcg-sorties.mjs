// Prochaines sorties des cartes à collectionner : relit les pages officielles des éditeurs et met à jour data/tcg-sorties.json.
// Seulement des pages publiques lisibles sans JavaScript ni compte, robots.txt respecté ; aucune page refusée n'est insistée (pokemon.com/fr, Star Wars: Unlimited : pas lus).
// Une date n'est ajoutée ou changée que si la page officielle l'écrit au jour près. Une lecture ratée ne supprime rien.
// Les sorties dont la date est passée descendent dans « dernieres ». ESSAI=1 : affiche les changements sans écrire.
import fs from "node:fs";
import path from "node:path";
const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), FICHIER = process.env.TCG_FICHIER || path.join(RACINE, "data", "tcg-sorties.json");
const UA = "Mozilla/5.0 (compatible; quandacheter-sorties/1.0; +https://quandacheter.com/robot/)";
const auj = new Date().toISOString().slice(0, 10), jours = (d) => Math.round((Date.parse(d) - Date.parse(auj)) / 864e5);
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ndash: "–", mdash: "—", hellip: "…" };
const texte = (h) => h.replace(/<[^>]+>/g, " ").replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16))).replace(/&#(\d+);/g, (_, x) => String.fromCodePoint(+x))
  .replace(/&([a-z]+);/gi, (m, x) => ENT[x.toLowerCase()] ?? m).replace(/[\s ]+/g, " ").trim();
const net = (t) => (t ?? "").replace(/\([^)]*\)/g, "").replace(/^Pok[ée]mon (?:TCG|JCC)\s*:\s*/i, "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const ncode = (c) => (c ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
// Dates écrites en toutes lettres (français ou anglais) ou AAAA.MM.JJ ; rien si seul le mois est donné.
const MOIS = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12, january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
const jour = (t) => { const s = (t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(), f = (y, m, d) => m && d >= 1 && d <= 31 ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null;
  let m = s.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/); if (m) return f(m[1], +m[2], +m[3]);
  m = s.match(/\b(1er|\d{1,2})\s+([a-z]+),?\s+(\d{4})/); if (m && MOIS[m[2]]) return f(m[3], MOIS[m[2]], parseInt(m[1]));
  m = s.match(/\b([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?,\s*(\d{4})/); if (m && MOIS[m[1]]) return f(m[3], MOIS[m[1]], +m[2]);
  return null; };
// robots.txt : règles « User-agent: * » (Disallow/Allow, jokers), la plus longue l'emporte.
const robots = new Map();
async function permis(u) {
  const o = new URL(u); if (!robots.has(o.origin)) robots.set(o.origin, await fetch(`${o.origin}/robots.txt`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) }).then((r) => r.ok ? r.text() : "").catch(() => ""));
  let tous = false, regles = [];
  for (const l of robots.get(o.origin).split(/\r?\n/)) { const [k, ...v] = l.replace(/#.*/, "").split(":"), val = v.join(":").trim(), cle = k.trim().toLowerCase();
    if (cle === "user-agent") tous = val === "*"; else if (tous && (cle === "disallow" || cle === "allow") && val) regles.push([cle === "allow", val]); }
  const p = o.pathname + o.search, ok = regles.filter(([, r]) => new RegExp("^" + r.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$")).test(p)).sort((a, b) => b[1].length - a[1].length)[0];
  return !ok || ok[0];
}
async function lire(u) {
  if (!(await permis(u))) throw new Error(`robots.txt interdit ${u}`);
  const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9,en;q=0.8" }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`${u} : HTTP ${r.status}`); const t = await r.text();
  if (/Pardon Our Interruption|cf-chl|captcha/i.test(t)) throw new Error(`${u} : page anti-robot, abandon`); return t;
}
// Ce qui n'est pas un produit scellé de cartes : protège-cartes, tapis, rangement.
const ACCESSOIRE = /sleeve|playmat|tapis|storage|rangement|card case|binder|classeur|dice|d[ée]s\b/i;
const typeDe = (n) => /deck/i.test(n) ? "deck" : /\bbox\b|\bset\b|collection|coffret|\btin\b|bundle/i.test(n) && !/booster/i.test(n) ? "coffret" : "extension";
// Lecteurs : chacun rend [{ nom, code?, date, extrait, source, langue }] ; une liste vide compte comme un échec.
const LECTEURS = {
  async pokemon() { const u = "https://press.pokemon.com/en/Items/Schedule?period=All&types=3", h = await lire(u);
    return [...h.matchAll(/class="prod-name"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="td-date">([\s\S]*?)<\/td>/g)].map(([, n, d]) => ({ nom: texte(n).replace(/^Pok[ée]mon TCG:\s*/i, ""), date: jour(texte(d)), extrait: `${texte(n)} — ${texte(d)}`, source: u, langue: "en", type: "extension" })); },
  async onepiece() { const out = [];
    for (const u of ["https://fr.onepiece-cardgame.com/products/", "https://fr.onepiece-cardgame.com/products/?page=2"]) { const h = await lire(u);
      for (const [, cat, lien, titre, d] of h.matchAll(/data-cat="([a-z]+)"[\s\S]*?href="([^"]+)"[\s\S]*?<h4 class="linkListColTitle">([\s\S]*?)<\/h4>[\s\S]*?<time[^>]*>([\s\S]*?)<\/time>/g)) {
        const t = texte(titre), code = t.match(/\[([A-Z]+-?\d+)\]/)?.[1], nom = t.replace(/\s*\[[^\]]*\]\s*$/, "");
        if (ACCESSOIRE.test(nom) || cat === "others" && !/box|set|collection/i.test(nom)) continue;
        out.push({ nom, code, date: jour(texte(d)), extrait: `Date de sortie ${texte(d)}`, source: u, lien, langue: "fr", type: cat === "decks" ? "deck" : cat === "others" ? "coffret" : "extension" }); } }
    return out; },
  async magic() { const u = "https://magic.wizards.com/fr/products", h = await lire(u);
    return [...h.matchAll(/<span[^>]*>\s*([^<]{6,40}?\d{4})\s*<\/span>\s*<h3[^>]*>([^<]+)<\/h3>/g)].map(([, d, n]) => ({ nom: texte(n), date: jour(texte(d)), extrait: `${texte(n)} — ${texte(d)}`, source: u, langue: "fr", type: "extension" }))
      .filter((x) => !/secret lair/i.test(x.nom)); },
  async dragonball() { const u = "https://www.dbs-cardgame.com/fw/en/products/", h = await lire(u);
    return [...h.matchAll(/<a href="([^"]+)" class="cardLink">[\s\S]*?<h3 class="cardText">([\s\S]*?)<\/h3>[\s\S]*?RELEASE<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g)].map(([, lien, t, d]) => { const n = texte(t), code = n.match(/\[([A-Z]+\d+)\]/)?.[1];
      return { nom: `${n.replace(/\s*\[[^\]]*\]\s*$/, "")} (Fusion World)`, code, date: jour(texte(d)), extrait: `${n} ${texte(d)}`, source: u, lien, langue: "en", type: typeDe(n) }; }).filter((x) => !ACCESSOIRE.test(x.nom)); },
  // Lorcana : chaque extension annoncée a sa page ; seule une date « Lancement officiel » au jour près est reprise.
  async lorcana(j) { const out = [];
    for (const s of j.sorties.filter((x) => /disneylorcana\.com\/fr\/product\//.test(x.source))) { const t = texte(await lire(s.source)), m = t.match(/Lancement officiel\s*:\s*([^.]{6,30}?\d{4})/i);
      if (m && jour(m[1])) out.push({ nom: s.nom_fr, date: jour(m[1]), extrait: `Lancement officiel: ${m[1]}`, source: s.source, langue: "fr", type: s.type }); else out.push({ nom: s.nom_fr, date: null, source: s.source }); }
    return out; },
  // Yu-Gi-Oh! : les « Dernières sorties » du menu, puis la date de chaque fiche produit (« Release Date: 18 March 2027 »).
  async yugioh(j) { const h = await lire("https://www.yugioh-card.com/eu/fr/product-category/boosters/");
    const liens = [...new Set([...j.sorties.map((s) => s.source).filter((s) => /yugioh-card\.com\/eu\/fr\/product\//.test(s)), ...[...h.matchAll(/href="(\/eu\/fr\/product\/[a-z0-9-]+\/)"/g)].map((m) => `https://www.yugioh-card.com${m[1]}`)])].slice(0, 16), out = [];
    for (const u of liens) { const p = await lire(u).catch(() => null); if (!p) continue; const d = p.match(/Release Date:([\s\S]{0,80}?\d{4})/)?.[1], n = p.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1];
      if (n && d) out.push({ nom: texte(n), date: jour(texte(d)), extrait: `Release Date: ${texte(d)}`, source: u, langue: "fr", type: typeDe(texte(n)) }); }
    return out; },
};
const fin = (s) => s.precision === "jour" ? s.date : s.precision === "mois" ? s.periode + "-31" : s.precision === "trimestre" ? `${s.periode.slice(0, 4)}-${String(+s.periode.slice(-1) * 3).padStart(2, "0")}-31` : s.date;
const db = JSON.parse(fs.readFileSync(FICHIER, "utf8")), journal = [];
for (const [id, j] of Object.entries(db.jeux)) {
  const lecteur = LECTEURS[id]; if (!lecteur) { journal.push(`${id} : pas de lecture automatique`); continue; }
  let lus; try { lus = (await lecteur(j)).filter((x) => x.nom); } catch (e) { journal.push(`${id} : lecture impossible, rien changé (${String(e.message ?? e).slice(0, 160)})`); continue; }
  if (!lus.length) { journal.push(`${id} : aucune sortie lue (page changée ?), rien changé`); continue; }
  const toutes = [...j.sorties, ...j.dernieres], chg = [];
  for (const x of lus) {
    // Dates absurdes (coquille « 2020 » sur une page 2026) : ignorées.
    if (!x.date || jours(x.date) < -400 || jours(x.date) > 3 * 365) continue;
    const e = toutes.find((s) => x.code && s.code && ncode(s.code) === ncode(x.code)) ?? toutes.find((s) => s.source === x.source && /\/product\//.test(x.source))
      ?? toutes.find((s) => [s.nom_fr, s.nom_en].some((n) => n && net(n) === net(x.nom)));
    if (e) {
      // Seulement la même version linguistique : la date anglaise ne remplace pas la date française.
      if (e.langue !== x.langue && e.statut === "officiel") continue;
      if (e.precision === "jour" && e.date === x.date && e.statut === "officiel") continue;
      chg.push(`maj ${e.nom_fr} : ${e.date ?? e.periode ?? "sans date"} -> ${x.date}`);
      Object.assign(e, { date: x.date, precision: "jour", statut: "officiel", langue: x.langue, source: x.source, extrait: x.extrait }); delete e.periode;
    } else if (jours(x.date) >= 0) {
      const n = { nom_fr: x.nom, ...(x.langue === "en" ? { nom_en: x.nom.replace(/\s*\((?:Fusion World|Masters)\)$/, "") } : {}), ...(x.code ? { code: x.code } : {}), type: x.type, date: x.date, precision: "jour", langue: x.langue, statut: "officiel", source: x.lien && /^https?:/.test(x.lien) ? x.lien : x.source, extrait: x.extrait, ajout: auj };
      j.sorties.push(n); toutes.push(n); chg.push(`ajout ${x.nom} : ${x.date}`);
    }
  }
  j.lu = new Date().toISOString(); if (chg.length) j.modifie = auj;
  journal.push(`${id} : ${lus.length} produits lus, ${chg.length ? chg.join(" ; ") : "aucun changement"}`);
}
// Les sorties passées descendent dans « dernieres » (les plus récentes d'abord, dix au plus).
for (const [id, j] of Object.entries(db.jeux)) {
  const passees = j.sorties.filter((s) => fin(s) && fin(s) < auj); if (!passees.length) continue;
  j.sorties = j.sorties.filter((s) => !passees.includes(s));
  j.modifie = auj;
  j.dernieres = [...passees, ...j.dernieres].sort((a, b) => (fin(b) ?? "").localeCompare(fin(a) ?? "")).slice(0, 10);
  journal.push(`${id} : ${passees.map((s) => s.nom_fr).join(", ")} -> dernières sorties`);
}
console.log(journal.map((l) => `[tcg-sorties] ${l}`).join("\n"));
if (process.env.ESSAI) console.log("[tcg-sorties] essai : fichier non écrit");
else fs.writeFileSync(FICHIER, JSON.stringify(db, null, 1) + "\n");
