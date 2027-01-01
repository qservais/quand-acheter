// Contrôle des pages construites, sans réseau : plan du site, noindex, canoniques et hreflang doivent dire la même chose.
//   node scripts/verifier-seo.mjs releve <dossier out> <adresse du site> <sortie.json>   relevé d'un site (une entrée par page construite)
//   node scripts/verifier-seo.mjs bilan <releve.json> [<releve.json>…]                    contrôle ; code 1 si une erreur (STRICT=1), sinon avertissement
// Chaque site se construit sur sa machine (publier.yml) : le relevé est petit et voyage, le bilan croise les trois.
// Erreurs cherchées : adresse du plan du site absente, redirigée ou en noindex ; canonique vers une autre page ; page ouverte oubliée du plan ;
// hreflang vers une page absente ou fermée, sans lien retour, ou posé sur une page elle-même fermée.
import fs from "node:fs";
import path from "node:path";
const TETE = 96 * 1024;
const attr = (t, n) => t.match(new RegExp(`\\s${n}="([^"]*)"`, "i"))?.[1]?.replaceAll("&amp;", "&") ?? null;
// Balises utiles d'une page. On ne lit que ce qui précède <body> : un texte de page qui cite une balise ne compte pas.
export function lirePage(html) {
  const fin = html.search(/<body[\s>]/i), tete = fin < 0 ? html : html.slice(0, fin), metas = tete.match(/<meta\s[^>]*>/gi) ?? [], liens = tete.match(/<link\s[^>]*>/gi) ?? [];
  const robots = metas.filter((m) => /\sname="(?:robots|googlebot)"/i.test(m)).map((m) => attr(m, "content") ?? "");
  const alt = {}; for (const l of liens) if (/\srel="alternate"/i.test(l)) { const h = attr(l, "hreflang"), u = attr(l, "href"); if (h && u) alt[h] = u; }
  return { ferme: robots.some((r) => /noindex|none/i.test(r)), can: liens.filter((l) => /\srel="canonical"/i.test(l)).map((l) => attr(l, "href"))[0] ?? null, alt };
}
// Un morceau de texte garde en mémoire la page entière dont il vient : sans cette copie, 45 000 pages demandent plus de 8 Go.
const copie = (o) => JSON.parse(JSON.stringify(o));
export const lirePlan = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replaceAll("&amp;", "&"));
export function relever(out, site) {
  const pages = {}, tampon = Buffer.alloc(TETE);
  const marcher = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "_next") marcher(f); continue; }
    if (e.name !== "index.html") continue;
    const k = fs.openSync(f), n = fs.readSync(k, tampon, 0, TETE, 0); fs.closeSync(k);
    let html = tampon.toString("utf8", 0, n); if (n === TETE && !/<body[\s>]/i.test(html)) html = fs.readFileSync(f, "utf8");
    const r = path.relative(out, d).split(path.sep).join("/"); pages[`${site}/${r ? `${r}/` : ""}`] = copie(lirePage(html)); } };
  marcher(out);
  const plans = [path.join(out, "sitemap.xml"), path.join(out, "fr", "sitemap.xml")].filter((f) => fs.existsSync(f));
  return { site, pages, plan: plans.flatMap((f) => lirePlan(fs.readFileSync(f, "utf8"))) };
}
// Gabarit d'une adresse (/produit/…, /quand-acheter/…), pour compter par type de page.
export const gabarit = (u) => { const p = new URL(u).pathname.split("/").filter(Boolean), f = p[0] === "fr" ? p.shift() : null; return `${f ? "/fr" : ""}/${p.length > 1 ? `${p[0]}/…` : p[0] ?? ""}`; };
export function bilan(releves) {
  const pages = new Map(), plan = new Set(), sites = releves.map((r) => r.site), E = {};
  const note = (t, u, v) => (E[t] ??= []).push(v ? `${u} → ${v}` : u);
  // quandacheter.com a deux relevés (Belgique, France) : les pages /fr/ de la variante France remplacent celles que le site belge construit encore.
  const variante = (r) => Object.keys(r.pages).some((u) => new URL(u).pathname.startsWith("/fr/produit/")), france = releves.some(variante);
  for (const r of releves) { const v = variante(r), garder = (u) => !france || v || !new URL(u).pathname.startsWith("/fr/");
    for (const [u, p] of Object.entries(r.pages)) if (garder(u)) pages.set(u, p);
    for (const u of r.plan) if (garder(u)) { if (plan.has(u)) note("plan : adresse en double", u); plan.add(u); } }
  // On ne juge un lien vers un autre site que si son relevé est là.
  const connu = (u) => sites.some((s) => u.startsWith(`${s}/`)) && (france || !new URL(u).pathname.startsWith("/fr/"));
  for (const u of plan) { const p = pages.get(u); if (!p) note("plan : page absente", u); else if (p.ferme) note("plan : page en noindex", u); else if (p.can && p.can !== u) note("plan : canonique vers une autre page", u, p.can); }
  for (const [u, p] of pages) {
    if (!p.ferme && !p.can && !/\/404\/$/.test(u)) note("page ouverte sans canonique", u);
    if (!p.ferme && p.can === u && !plan.has(u)) note("page ouverte absente du plan", u);
    const l = Object.entries(p.alt); if (!l.length) continue;
    if (p.ferme) { note("hreflang : posé sur une page fermée", u); continue; }
    if (!l.some(([, v]) => v === u)) note("hreflang : la page ne se cite pas", u);
    for (const [h, v] of l) { if (v === u || h === "x-default" || !connu(v)) continue; const q = pages.get(v);
      if (!q) note("hreflang : vers une page absente", u, v); else if (q.ferme) note("hreflang : vers une page fermée", u, v); else if (!Object.values(q.alt).includes(u)) note("hreflang : sans lien retour", u, v); }
  }
  const G = {}; for (const [u, p] of pages) { const k = `${new URL(u).host}${gabarit(u)}`, g = G[k] ??= { construites: 0, ouvertes: 0, plan: 0 }; g.construites++; if (!p.ferme) g.ouvertes++; if (plan.has(u)) g.plan++; }
  return { erreurs: E, gabarits: G, pages: pages.size, plan: plan.size };
}
if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href) {
  const [, , mode, ...a] = process.argv;
  if (mode === "releve") { const r = relever(a[0], a[1]); fs.writeFileSync(a[2], JSON.stringify(r)); console.log(`[seo] ${a[1]} : ${Object.keys(r.pages).length} pages, ${r.plan.length} adresses au plan du site`); }
  else if (mode === "bilan") { const b = bilan(a.map((f) => JSON.parse(fs.readFileSync(f, "utf8")))), n = Object.values(b.erreurs).reduce((s, l) => s + l.length, 0);
    console.log(`[seo] ${b.pages} pages, ${b.plan} au plan du site, ${n} incohérence(s)`);
    for (const [t, l] of Object.entries(b.erreurs).sort((x, y) => y[1].length - x[1].length)) { console.log(`  ${l.length} × ${t}`); for (const x of l.slice(0, 5)) console.log(`      ${x}`); }
    if (process.env.DETAIL) fs.writeFileSync(process.env.DETAIL, JSON.stringify(b, null, 1));
    if (n && process.env.GITHUB_ACTIONS) console.log(`::warning title=Plan du site et hreflang::${n} incohérence(s) : ${Object.entries(b.erreurs).map(([t, l]) => `${l.length} ${t}`).join(" ; ")}`);
    if (n && process.env.STRICT === "1") process.exit(1); }
  else { console.error("Usage : releve <out> <site> <sortie.json> | bilan <releve.json>…"); process.exit(2); }
}
