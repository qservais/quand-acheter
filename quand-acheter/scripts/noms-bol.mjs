// Noms néerlandais des fiches bol pour wanneerkopen.com, quand data/nl.json n'en a pas (scripts/bol.mjs ne le note que si la page néerlandaise de la
// liste bol porte le même code-barres au même passage : 7 288 fiches vivantes sans nom au 1er janvier 2027, affichées en français mêlé de néerlandais).
// node scripts/noms-bol.mjs [copie de la branche donnees-bol]
//  1. bol-flux.json : adresse officielle de la page néerlandaise du produit ; le nom en est tiré (nomAdresse), marque, référence et chiffres repris du nom connu.
//  2. Reste sans nom lisible : marque, référence et rayon en néerlandais (nomNeutre). Jamais un nom français.
//  3. BOL_NOMS=120 : titres officiels demandés à bol par code-barres (/api/bol?noms=…), pour remplacer peu à peu les noms tirés des étapes 1 et 2.
// Entrée de data/nl.json : [nom, chemin, adresse figée, origine]. L'adresse figée est celle que la fiche avait sans nom : elle ne change jamais.
// Origine : « a » adresse bol, « n » nom neutre, « b » titre officiel reçu par code-barres. Ces fiches restent fermées à Google
// (src/lib/fiche-nl.ts) : les ouvrir d'un coup serait une ouverture en lot.
import fs from "node:fs/promises";
import path from "node:path";
import { nomBol } from "../config/bol.mjs";
import { RAYONS } from "../config/adresses-nl.mjs";
import { slugDe } from "../config/langues.mjs";
import { DATA, DIR, code, json, sleep } from "./garder.mjs";
import { ecrire, lire } from "./fichiers.mjs";
import { mots, motsDe } from "./langues-noms.mjs";
const sansAccent = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, ""), morceaux = (t) => sansAccent(String(t)).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
// Écriture habituelle de chaque mot dans les titres néerlandais déjà publiés par bol : « crème », « Philips », « wasmachine ».
export function ecritures(noms) {
  const c = new Map();
  for (const n of noms) n.split(/[\s,()/]+/).forEach((w, i) => { if (!/^\p{L}[\p{L}\d'’&.-]*$/u.test(w)) return; const k = morceaux(w).join("-"), m = c.get(k) ?? c.set(k, new Map()).get(k); m.set(w, (m.get(w) ?? 0) + (i ? 1 : 0.2)); });
  return new Map([...c].map(([k, m]) => { const l = [...m].sort((a, b) => b[1] - a[1]), t = l[0][0]; return [k, t === t.toUpperCase() && t.length > 4 ? l.find(([w]) => w !== w.toUpperCase())?.[0] ?? t : t]; }));
}
const OUTILS = new Set("aan als bij de den der die dat een en het in met naar of om op per te tot uit van voor zonder incl inclusief".split(" ")), UNITES = /^(l|ml|cl|cm|mm|m|m2|m3|inch|kg|g|gr|w|kw|kwh|v|ah|mah|bar|gb|tb|hz|db|liter|watt|rpm|min)$/;
const serre = (t) => sansAccent(t).toLowerCase().replace(/[^a-z0-9]/g, ""), capacites = (t) => [...String(t).matchAll(/(?<![\d.,])(\d+) ?(go|gb|to|tb)\b/gi)].map(([, d, u]) => `${d}${/^t/i.test(u) ? "TB" : "GB"}`);
// Références (lettres et chiffres, 5 signes ou plus), capacités et cotes du nom connu absentes de « vu ». null : les capacités se contredisent.
function precisions(nom, vu) {
  const s = serre(vu), c = capacites(nom), cv = capacites(vu); if (c.length && cv.length && !c.some((x) => cv.includes(x))) return null;
  const refs = String(nom).split(/[\s,()]+/).map((x) => x.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "")).filter((x) => serre(x).length >= 5 && /\d/.test(x) && /[A-Z]/.test(x) && !/[a-zà-ÿ]{3}/.test(x) && !/^\d+(?:[.,]\d+)?(?:[a-z]{1,3}|GB|TB|DPI|RPM|MP|VA|BAR|PSI|WH|MAH)$/i.test(x) && !s.includes(serre(x)));
  const cotes = String(nom).match(/\d+(?:[.,]\d+)?(?: ?x ?\d+(?:[.,]\d+)?){1,2} ?cm/i)?.[0], nc = cotes?.match(/\d+/g) ?? [], vn = new Set(vu.match(/\d+/g) ?? []);
  return [...refs.slice(0, 1), ...(cv.length ? [] : c.slice(0, 1)), ...(cotes && !nc.every((x) => vn.has(x) || s.includes(nc.join("x"))) ? [cotes] : [])];
}
// « https://www.bol.com/be/nl/p/heinner-wasmachine-10-kg/930…/ » et le nom français « Lave-linge Heinner, … » → « Heinner wasmachine 10 kg ».
export function nomAdresse(url, nom, marque, ecrit = new Map(), max = 75) {
  const s = url?.match(/^https:\/\/www\.bol\.com\/(?:be|nl)\/nl\/p\/([a-z0-9-]+)\/\d+/)?.[1]; if (!s) return null;
  const t = s.split("-").filter(Boolean), connus = new Map();
  // Ce que le nom connu écrit déjà : marque, référence, « 2,07 », « RMI18-0 ». Seulement ce qui n'est pas un mot français.
  for (const w of [marque ?? "", ...String(nom).split(/[\s,()/+]+(?!\d)|,\s+/)]) { const k = morceaux(w); if (!k.length || k.length === 1 && k[0].length < 2 && !/\d/.test(k[0]) || motsDe("fr", w, null).length) continue; connus.set(k.join(""), w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "")); }
  const out = []; let i = 0;
  while (i < t.length) {
    let pris = 0;
    for (let n = Math.min(5, t.length - i); n > 0; n--) { const k = t.slice(i, i + n).join("-"), v = connus.get(k.replaceAll("-", "")), e = ecrit.get(k); if (n === 1 && OUTILS.has(k) && out.length) break; const x = v && (n > 1 || /\d/.test(v) || !e) ? v : e; if (x && (n > 1 || /\D/.test(k) || v)) { out.push(x); pris = n; break; } }
    if (!pris) {
      const w = t[i], suivant = t[i + 1];
      // « wasprogramma-s » : pluriel à apostrophe.
      if (w === "s" && /[aiouy]$/i.test(out.at(-1) ?? "")) out[out.length - 1] += "'s";
      // « 2-07-inch » : virgule ou intervalle, l'adresse ne le dit pas : le nom s'arrête avant, aucun chiffre deviné.
      else if (/^\d+$/.test(w) && /^\d+(?:[a-z]{1,3})?$/.test(suivant ?? "") && !(w.length > 2 && suivant.length > 2)) break;
      else out.push(w);
      pris = 1;
    }
    i += pris;
  }
  // Ce qui distingue une version d'une autre (référence, capacité, cotes) et manque à l'adresse est ajouté ; une capacité différente : adresse écartée.
  const suite = precisions(nom, out.join(" ")); if (!suite) return null;
  const place = max - suite.join(" ").length - (suite.length ? 1 : 0);
  let l = out; while (l.length > 1 && l.join(" ").length > place) l = l.slice(0, -1);
  // Jamais de fin sur un mot-outil ou un nombre sans son unité.
  while (l.length > 1 && (OUTILS.has(l.at(-1).toLowerCase()) || l.length < out.length && /^\d+$/.test(l.at(-1)) || out.length < t.length && /^\d{1,2}$/.test(l.at(-1)))) l = l.slice(0, -1);
  const r = [...l, ...suite].join(" ").replace(/(\d) (gb|tb)\b/gi, (_, d, u) => `${d}${u.toUpperCase()}`).replace(/(\d) (kg|cm|mm|ml|inch|liter)\b/gi, (_, d, u) => `${d} ${u.toLowerCase()}`).replace(/(\d) ([wv])\b/g, (_, d, u) => `${d} ${u.toUpperCase()}`);
  return r.length < 4 || !/\p{L}{2}/u.test(r) ? null : r[0].toUpperCase() + r.slice(1);
}
// Rayon au singulier, en néerlandais (nl/textes*.json) : « een wasmachine » → « wasmachine ».
const ARTICLE = /^(een|de|het)\s+/i;
// Mots français trop proches d'un nom de gamme ou d'un mot anglais pour le lexique, mais jamais utiles dans un nom réduit à sa marque et sa référence.
const VIDES = /^(?:robot|culinaire|p[âa]tissier|m[ée]nager|imprimante|machine|appareil|table|friteuse|four|cr[èe]me|d[ée]pilatoire|bain|pool|piscine|dual|drone|frigo|go|to|noir|blanc|lot|pack|set|mini)$/i;
const COULEUR = /^(?:noire?|blanche?|grise?|argent|bleue?|rouge|verte?|zwart|wit|grijs|zilver|blauw|rood|groen|compatible|negro|blanco|azul)$/i;
const COURTS = { "oordopjes of een koptelefoon": "koptelefoon", "toestel voor gezichtsverzorging": "gezichtsverzorging", "zaag of schuurmachine": "elektrisch gereedschap", "airco of ventilator": "klimaattoestel", "droogvoer voor je hond": "hondenvoer", "droogvoer voor je kat": "kattenvoer", "natvoer voor je kat": "kattenvoer" };
// Marque, référence et chiffres du nom connu, puis le rayon : « Siemens VS06A111 sledestofzuiger ».
export function nomNeutre(nom, marque, rayon, marques = new Map()) {
  const r0 = rayon.replace(ARTICLE, ""), r = COURTS[r0] ?? r0, net = String(nom).replace(/[®™©]/g, ""), l = net.split(/[\s,()]+/).map((x) => x.replace(/^[^\p{L}\d]+|[^\p{L}\d"+]+$/gu, "")).filter(Boolean), francais = (x) => /^(?:à|a|d|de|du|des|en|et|le|la|les|l|ou|un|une|avec|sans|pour|sur|au|aux|par|dans|série)$/i.test(x) || motsDe("fr", x.replace(/[-/]/g, " "), null).length > 0 || /^[dl]['’]/i.test(x);
  // Début du nom jusqu'au premier mot français (« Happy Little Dinosaurs »), sinon la marque lue n'importe où dans le nom (« Compresseur … Ryobi »).
  const k = l.findIndex((x) => francais(x) || VIDES.test(x)), debut = l.slice(0, k < 0 ? 6 : Math.min(k, 6)), m = (/^sans marque|^merkloos|^geen merk/i.test(marque ?? "") ? "" : marque?.trim()) || [...l, ...l.slice(0, -1).map((x, i) => `${x} ${l[i + 1]}`)].map((x) => marques.get(serre(x))).find(Boolean);
  // Nom qui commence par du français (« Casque sans fil Beats Studio Pro Noir ») : la gamme est ce qui suit la marque, jusqu'au mot français suivant.
  const tete = serre((m ?? "").split(" ")[0]), j = debut.length || tete.length < 3 ? -1 : l.findIndex((x) => serre(x) === tete), apres = j < 0 ? [] : l.slice(j, j + 7), f = apres.findIndex((x, i) => i && (francais(x) || VIDES.test(x) || COULEUR.test(x))), gamme = f < 0 ? apres : apres.slice(0, f);
  const t = debut.length && /\p{L}{2}/u.test(debut.join(" ")) ? debut : gamme.length > 1 ? gamme : [], vu = () => serre(t.join(" ")); if (m && !vu().includes(serre(m))) t.unshift(m);
  const p = precisions(net, t.join(" ")) ?? []; for (const x of p) if (!vu().includes(serre(x))) t.push(x);
  const x = [...t, serre(t.join(" ")).includes(serre(r)) ? "" : r].filter(Boolean).join(" "); return x[0].toUpperCase() + x.slice(1);
}
async function main() {
  const NLF = path.join(DATA, "nl.json"), nl = await lire(NLF, { rayons: {}, p: {} }), T = nl.p ??= {}, D = process.argv[2], RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const { CATEGORIES } = await import("../config/categories.mjs"), textes = Object.assign({}, ...await Promise.all((await fs.readdir(path.join(RACINE, "nl"))).filter((f) => /^textes.*\.json$/.test(f)).sort().map((f) => json(path.join(RACINE, "nl", f), {}))));
  const un = Object.fromEntries(CATEGORIES.map((c) => [c.slug, textes[c.one] ?? RAYONS[c.slug] ?? c.slug]));
  const flux = D ? await json(path.join(D, "bol-flux.json"), null) : null, urls = new Map(Object.entries(flux?.p ?? {}).map(([e, x]) => [code(e), x[2]]));
  const ecrit = ecritures(Object.values(T).filter((x) => x[0] && !x[3]).map((x) => x[0])), P = [];
  for (const f of await fs.readdir(DIR)) { if (!f.startsWith("bol-")) continue; const p = await json(path.join(DIR, f)); if (p?.id && p.merchant === "bol") P.push(p); }
  const marques = {}; for (const f of await fs.readdir(path.join(DATA, "specs")).catch(() => [])) for (const [e, x] of Object.entries(await json(path.join(DATA, "specs", f), {}))) if (x?.m) marques[code(e)] = x.m;
  // Marques connues, pour les retrouver dans un nom : au moins deux fiches, jamais un mot français.
  const cm = new Map(); for (const m of Object.values(marques)) if (m.length > 2 && !/^sans marque|^merkloos|^geen merk/i.test(m)) cm.set(m, (cm.get(m) ?? 0) + 1);
  const MARQUES = new Map([...cm].filter(([m, c]) => c > 1 && !motsDe("fr", m, null).length).sort((a, b) => a[1] - b[1]).map(([m]) => [serre(m), m]));
  const n = { a: 0, n: 0, b: 0, tels: 0 }, net = (p) => ({ ...p, name: p.name.replace(/\s+/g, " ") }), marque = (p) => p.brand ?? marques[code(p.gtin)] ?? null;
  for (const p of P) {
    const e = T[p.id]; if (e && e[3] !== "n") continue;
    const fige = e?.[2] ?? slugDe(net(p), nl), u = urls.get(code(p.gtin)), a = nomAdresse(u, p.name, marque(p), ecrit), chemin = u?.replace(/^https:\/\/www\.bol\.com\/nl\/nl\//, "https://www.bol.com/be/nl/").replace(/^https:\/\/www\.bol\.com\//, "") ?? e?.[1] ?? "";
    if (a && !motsDe("fr", a, marque(p)).length && a.split(" ").length > 1) { T[p.id] = [a, chemin, fige, "a"]; n.a++; }
    else if (!e) { T[p.id] = [motsDe("fr", p.name, marque(p)).length ? nomNeutre(p.name, marque(p), un[p.category], MARQUES) : p.name, chemin, fige, "n"]; n.n++; }
  }
  // Titres officiels, les fiches vivantes d'abord, celles au nom neutre en tête.
  const MAX = Number(process.env.BOL_NOMS ?? 0), BASE = process.env.BOL_URL || "https://quandacheter.com/api/bol", vif = (p) => Date.now() - Date.parse(p.lastSeen) < 10 * 864e5;
  const file = P.filter((p) => /^\d{13}$/.test(p.gtin ?? "") && /^[an]$/.test(T[p.id]?.[3] ?? "") && vif(p)).sort((x, y) => T[y.id][3].localeCompare(T[x.id][3])).slice(0, MAX);
  for (let i = 0; i < file.length; i += 10) {
    const lot = file.slice(i, i + 10); let b = null;
    try { const r = await fetch(`${BASE}?noms=${lot.map((p) => p.gtin).join(",")}`, { signal: AbortSignal.timeout(60000) }); if (r.status !== 200) { console.log(`[noms bol] arrêt : ${r.status}`); break; } b = await r.json(); } catch (x) { console.log(`[noms bol] ${x.message}`); break; }
    for (const p of lot) { const x = b?.[p.gtin], t = x?.[0] && nomBol(x[0]), e = T[p.id]; if (!t || motsDe("fr", t, marque(p)).length) { T[p.id] = [e[0], e[1], e[2], e[3] === "n" ? "N" : "A"]; n.tels++; continue; } T[p.id] = [t, x[1]?.replace(/^https:\/\/www\.bol\.com\//, "") || e[1], e[2], "b"]; n.b++; }
    await sleep(1500);
  }
  if (n.a + n.n + n.b + n.tels) await ecrire(NLF, JSON.stringify({ rayons: nl.rayons ?? {}, p: Object.fromEntries(Object.entries(T).sort(([a], [b]) => a.localeCompare(b))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
  console.log(`[noms bol] ${n.a} noms tirés de l'adresse bol, ${n.n} noms neutres, ${n.b} titres officiels, ${n.tels} gardés (titre bol absent ou français)`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((x) => { console.error(x); process.exit(1); });
