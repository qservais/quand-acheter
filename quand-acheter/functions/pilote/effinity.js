// Effinity (Costway) : clics, ventes et commissions, par l'API v3 (https://api.effinity.fr/apiv3/docs). Lu en direct par la page pilote (protégée par
// _middleware.js) et chaque matin par pilote/metriques.mjs. La clé est dans l'adresse chez Effinity : aucune adresse ne va dans une erreur ou un journal.
import { origines } from "../../config/origines.mjs";
const BASE = "https://api.effinity.fr/apiv3", JOURS = 30, CACHE_S = 7200, CACHE_ERREUR_S = 900, MAX_PAGES = 20;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const r2 = (x) => Math.round((Number(x) || 0) * 100) / 100;
const STATUTS = { pending: "enAttente", reported: "enAttente", validated: "acceptees", cancelled: "refusees" };
async function lire(cle, chemin, params, fetcher) {
  const r = await fetcher(`${BASE}/${encodeURIComponent(cle)}/publisher/${chemin}?${new URLSearchParams(params)}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(30000) }).catch(() => null);
  if (!r?.ok) throw new Error(`Effinity ${chemin} : ${r ? r.status : "injoignable"}`);
  const j = await r.json().catch(() => null), l = Array.isArray(j) ? j : Object.values(j ?? {}).find(Array.isArray); // { pagination, conversions: [...] } au 1/01/2027
  if (!Array.isArray(l)) throw new Error(`Effinity ${chemin} : réponse inattendue (${Object.keys(j ?? {}).slice(0, 8).join(", ") || "vide"})`);
  return { l, derniere: Number(j?.pagination?.lastPage ?? j?.meta?.lastPage) || 1 };
}
// debut, fin : AAAA-MM-JJ, 90 jours au plus. Une vente au statut inconnu reste « en attente », jamais perdue.
export async function releveEffinity(cle, debut, fin, fetcher = fetch) {
  const ventes = [];
  for (let page = 1, der = 1; page <= der && page <= MAX_PAGES; page++) {
    const x = await lire(cle, "conversions", { start: debut, end: fin, dateType: "conversionDate", conversionType: "all", status: "all", page, perPage: 100 }, fetcher);
    ventes.push(...x.l); der = x.derniere;
  }
  // Clics : une panne ici n'empêche pas de lire les ventes.
  let erreurClics = null;
  const rap = await lire(cle, "reporting", { start: debut, end: fin, reportingType: "activity", view: "byProgram" }, fetcher).then((x) => x.l).catch((e) => { erreurClics = e.message; return null; });
  const o = { debut, fin, ventes: ventes.length, clics: rap ? rap.reduce((t, x) => t + (Number(x.click) || 0), 0) : null, erreurClics, commission: 0,
    enAttente: { n: 0, commission: 0 }, acceptees: { n: 0, commission: 0 }, refusees: { n: 0, commission: 0 }, parMagasin: {}, parOrigine: origines(ventes.map((v) => [v.effiId, 1])) };
  for (const v of ventes) {
    const c = Number(v.commissionAmount) || 0, s = o[STATUTS[String(v.status).toLowerCase()] ?? "enAttente"], m = String(v.merchantName ?? v.programName ?? v.merchantId ?? "?");
    s.n++; s.commission = r2(s.commission + c); o.commission = r2(o.commission + c); o.parMagasin[m] = (o.parMagasin[m] ?? 0) + 1;
  }
  return o;
}
export async function onRequestGet({ env }) {
  const json = (o) => new Response(JSON.stringify(o), { headers: H });
  if (!env.EFFINITY_API_KEY) return json({ configure: false });
  const c = caches.default, k = new Request("https://cache.local/pilote/effinity"), hit = await c.match(k); if (hit) return new Response(hit.body, { headers: H });
  const j = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  let o; try { o = { configure: true, maj: new Date().toISOString(), ...(await releveEffinity(env.EFFINITY_API_KEY, j(JOURS - 1), j(0))) }; } catch (e) { o = { configure: true, erreur: String(e?.message ?? e).slice(0, 160) }; }
  await c.put(k, new Response(JSON.stringify(o), { headers: { ...H, "Cache-Control": `max-age=${o.erreur ? CACHE_ERREUR_S : CACHE_S}` } })); return json(o);
}
