// Mesure la recherche du site sur tout le catalogue, avec le code que le visiteur utilise (aucun réseau).
// Depuis quand-acheter/ : node --import ./scripts/charge-ts.mjs scripts/audit-recherche.mjs fr|nl [fichier de sortie JSON]
// Pour wanneerkopen.com, lancer depuis .nl (après node scripts/nl.mjs) : node --import ../scripts/charge-ts.mjs ../scripts/audit-recherche.mjs nl
// Requêtes de référence : tests/recherche/*.txt, plus des codes-barres, références et noms rares tirés du catalogue du jour.
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { brotliCompressSync, constants } from "node:zlib";
import path from "node:path"; import { fileURLToPath } from "node:url";
const ici = path.dirname(fileURLToPath(import.meta.url)), src = (f) => import(path.join(process.cwd(), "src", f));
const plat = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const br = (s) => brotliCompressSync(s, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }).length;
export function requetes(langue) {
  return readFileSync(path.join(ici, "../tests/recherche", `${langue}.txt`), "utf8").split("\n").filter((l) => l.trim() && l[0] !== "#").map((l) => {
    const c = l.split(/ \|(?= |$)/).map((x) => x.trim()), [f, site] = c[0].match(/^(.*?)(?: (be|fr))?$/).slice(1);
    // Les « | » d'une expression régulière n'ont pas d'espace devant : le découpage ne les touche pas.
    return { f, site: site ?? "", q: c[1], rayons: (c[2] ?? "").split(" ").filter(Boolean), nom: c[3] ? new RegExp(c[3]) : null, max: Number(c[4]) || 0 };
  });
}
// Échantillon régulier, toujours le même pour un même catalogue.
const pris = (l, n) => { const pas = Math.max(1, Math.floor(l.length / n)); return l.filter((_, i) => i % pas === 0).slice(0, n); };
export async function moteur() {
  // Variante France : ses fichiers de recherche sont sous src/app/fr/api/ (lancer depuis .france, langue « fr »).
  const api = existsSync(path.join(process.cwd(), "src/app/fr/api/recherche.json")) ? "app/fr/api" : "app/api";
  const { GET } = await src(`${api}/recherche.json/route.ts`), brut = await GET().text(), compact = JSON.parse(brut);
  const { live } = await src("lib/data.ts"), ps = live(), bySlug = new Map(ps.map((p) => [p.slug, p]));
  let poids = { index: brut.length, indexBr: br(brut) }, chercher;
  if (existsSync(path.join(process.cwd(), "src/lib/resultats.ts"))) {
    const r = await src("lib/resultats.ts"), cod = await (await src(`${api}/codes.json/route.ts`)).GET().text();
    poids = { ...poids, codes: cod.length, codesBr: br(cod) };
    const db = r.ouvrirIndex(compact), idx = r.preparer(db), codes = r.ouvrirCodes(JSON.parse(cod), db);
    chercher = (q) => { const x = r.chercher(q, db, idx, codes); return { list: x.list, exact: x.exact, pages: x.pages }; };
  } else { // avant la refonte du 1/01/2027 : la même suite que dans Search.tsx
    const { query, search, words, score } = await src("lib/search.ts"), { parModele, sansDoublons } = await src("components/Search.tsx"), { long } = await src("lib/index-recherche.ts");
    const items = compact.lignes.map(([name, s, p, r, st, , via, b, d, g, gb]) => ({ name, slug: long(name, s), p, cat: compact.rayons[r], c: compact.slugs[r], stock: st >= 1, sur: st === 2, via, b: compact.marques[b], d, g, gb })), it = new Map(items.map((i) => [i.slug, words(`${i.name} ${i.cat}`)])), pg = compact.pages.map((p) => ({ p, w: words(p.keys) }));
    chercher = (q) => { const w = query(q); if (!w.length) return { list: [], exact: true, pages: [] }; const { list, exact } = search(q, items, (i) => it.get(i.slug), (i) => i.stock ? 3 : 0);
      const vise = (i) => i.n > 1 && i.gb && w.every((x) => words(i.gb).includes(x)) && words(i.gb).length <= w.length + 1 ? 0 : 1;
      return { list: sansDoublons([...parModele(list)].sort((a, b) => vise(a) - vise(b))), exact, pages: exact ? pg.map((x) => ({ p: x.p, s: score(w, x.w, true) })).filter((x) => x.s > 0).slice(0, 2) : [] }; };
  }
  return { compact, ps, bySlug, poids, chercher };
}
export function specs() {
  const d = path.join(process.cwd(), "data/specs"), m = new Map(); if (!existsSync(d)) return m;
  for (const f of readdirSync(d)) if (/^\d\d\.json$/.test(f)) for (const [k, v] of Object.entries(JSON.parse(readFileSync(path.join(d, f), "utf8")))) { const r = v.w?.mpn ?? v.w?.mo; if (r) m.set(k, String(r)); }
  return m;
}
export async function audit(langue, n = 40) {
  const { compact, ps, poids, chercher } = await moteur(), sp = specs(), { groupe } = await src("lib/variantes.ts");
  const meme = (i, p) => i.slug === p.slug || (i.g && i.g === groupe(p)?.id);
  const ean = pris(ps.filter((p) => /^\d{12,13}$/.test(p.gtin ?? "")), n), ref = (p) => p.mpn ?? sp.get((p.gtin ?? "").padStart(13, "0")), avec = pris(ps.filter((p) => /\d/.test(ref(p) ?? "") && /^[\w./ -]{5,}$/.test(ref(p)) && (ref(p).match(/[a-z]/i) || ref(p).length > 6)), n);
  const jumeaux = new Map(); for (const p of ps) if (ref(p)) jumeaux.set(ref(p), (jumeaux.get(ref(p)) ?? new Set()).add(p.slug)); // deux annonces de la même référence
  const debut = (p) => p.name.split(" ").slice(0, 5).join(" ").replace(/[,(|].*$/, "").trim(), rares = pris(ps.filter((p) => debut(p).includes(" ") && debut(p).split(" ").some((w) => /[a-z]/i.test(w) && /\d/.test(w))), n);
  const cas = [...requetes(langue).map((r) => ({ ...r, ok: (i) => (!r.rayons.length || r.rayons.includes(i.c)) && (!r.nom || r.nom.test(plat(i.name))) && (!r.max || i.p <= r.max) })),
    ...ean.map((p) => ({ f: "code-barres", q: p.gtin, ok: (i) => meme(i, p) })), ...avec.map((p) => ({ f: "référence", q: ref(p), ok: (i) => meme(i, p) || jumeaux.get(ref(p)).has(i.slug) })),
    ...rares.map((p) => ({ f: "modèle rare", q: debut(p), ok: (i) => meme(i, p) || plat(i.name).startsWith(plat(debut(p))) }))];
  const res = [], ms = [];
  for (const c of cas) { const t = performance.now(), r = chercher(c.q); ms.push(performance.now() - t);
    const k = c.f === "vide" ? (!r.list.length || !r.exact ? 0 : -1) : r.list.slice(0, 8).findIndex(c.ok);
    res.push({ f: c.f, site: c.site || undefined, q: c.q, rang: k + 1, n: r.list.length, exact: r.exact, tete: r.list.slice(0, 3).map((i) => `${i.name.slice(0, 60)} [${i.c}] ${i.p}`) }); }
  ms.sort((a, b) => a - b);
  const par = {}; for (const r of res) { const x = par[r.f] ??= { n: 0, top1: 0, top3: 0, zero: 0 }; x.n++; if (r.rang === 1) x.top1++; if (r.rang >= 1 && r.rang <= 3) x.top3++; if (!r.n && r.f !== "vide") x.zero++; }
  const slugs = new Map(); for (const l of compact.lignes) slugs.set(l[1] + l[0], (slugs.get(l[1] + l[0]) ?? 0) + 1);
  const couverture = { fiches: ps.length, lignes: compact.lignes.length, doublons: [...slugs.values()].filter((x) => x > 1).length, sansRayon: compact.lignes.filter((l) => !compact.slugs[l[3]]).length, sansMarque: compact.lignes.filter((l) => !compact.marques[l[7]]).length };
  return { couverture, poids, temps: { mediane: Math.round(ms[ms.length >> 1]), p95: Math.round(ms[Math.floor(ms.length * .95)]) }, par, res };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = await audit(process.argv[2] ?? "fr"); console.log(r.couverture, r.poids, "ms par recherche", r.temps); console.table(r.par);
  const t = Object.values(r.par).reduce((a, x) => ({ n: a.n + x.n, top1: a.top1 + x.top1, top3: a.top3 + x.top3, zero: a.zero + x.zero })); console.log("total", t);
  if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(r, null, 1)); else for (const x of r.res.filter((x) => x.rang !== 1)) console.log(x.rang || "-", x.f, "·", x.q, "·", x.n, x.exact ? "" : "(approché)", x.tete.join(" / "));
}
